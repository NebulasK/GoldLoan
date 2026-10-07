using DocumentFormat.OpenXml.Spreadsheet;
using DocumentFormat.OpenXml.Wordprocessing;
using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Newtonsoft.Json;
using System.Data;
using System.Data.SqlClient;
using System.Numerics;
using static QuestPDF.Helpers.Colors;
using static System.Runtime.InteropServices.JavaScript.JSType;

namespace ICMS.Controllers
{
    public class AccountController : Controller
    {
        private readonly IConfiguration _configuration;
        private readonly ActivityLogger _activityLogger;
        private readonly AuthTokenService _authTokenService;
        private readonly EncryptionService _encryptionService;
        private readonly HttpClient _httpClient;

        public AccountController(IConfiguration configuration, ActivityLogger activityLogger, AuthTokenService authTokenService, EncryptionService encryptionService)
        {
            _configuration = configuration;
            _activityLogger = activityLogger;
            _authTokenService = authTokenService;
            _encryptionService = encryptionService;
        }

        // ============================================================
        // LOGIN PAGE
        // ============================================================
        [HttpGet]
        public IActionResult Login()
        {
            return View();
        }

        [HttpGet]
        public IActionResult ForgotPassword()
        {
            return View("~/Views/Account/ForgotPassword.cshtml");
        }

        // ============================================================
        // LOGIN
        // ============================================================

        [HttpPost]
        [EnableRateLimiting("LoginRateLimit")]
        public IActionResult Login(string EMail, string Password)
        {
            // ========================================================
            // BASIC VALIDATION
            // ========================================================
            if (string.IsNullOrWhiteSpace(EMail) || string.IsNullOrWhiteSpace(Password))
            {
                ViewBag.Error = "Invalid Email Or Password";
                return View();
            }

            // Prevent excessively large input
            if (EMail.Length > 200 || Password.Length > 200)
            {
                ViewBag.Error = "Invalid Email Or Password";
                return View();
            }

            // ========================================================
            // LOGIN ATTEMPT CONFIGURATION
            // ========================================================
            bool enableLoginAttempts = _configuration.GetValue<bool>("Security:EnableLoginAttempts");

            int maxLoginAttempts = _configuration.GetValue<int>("Security:MaxLoginAttempts", 5);

            int lockoutMinutes = _configuration.GetValue<int>("Security:LockoutMinutes", 15);

            string connStr = _configuration.GetConnectionString("CAMSConnection");

            using (SqlConnection con = new SqlConnection(connStr))
            {
                con.Open();

                // ====================================================
                // GET USER
                // ====================================================
                string query = @"SELECT Code, Role_Code, EMail, Password, Is_Active, FailedLoginAttempts, LockoutUntil FROM MST_USER_DEMO WHERE EMail = @EMail AND Is_Active = 1";

                int userId = 0;
                int roleCode = 0;
                string storedPassword = "";
                int failedAttempts = 0;
                DateTime? lockoutUntil = null;

                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.Add("@EMail", SqlDbType.VarChar, 200).Value = EMail.Trim();

                    using (SqlDataReader dr = cmd.ExecuteReader())
                    {
                        // =================================================
                        // USER NOT FOUND
                        // =================================================
                        if (!dr.Read())
                        {
                            ViewBag.Error = "Invalid Email Or Password";
                            return View();
                        }

                        userId = Convert.ToInt32(dr["Code"]);
                        roleCode = Convert.ToInt32(dr["Role_Code"]);

                        storedPassword = dr["Password"]?.ToString() ?? "";

                        // =================================================
                        // ONLY READ ATTEMPT VALUES WHEN ENABLED
                        // =================================================
                        if (enableLoginAttempts)
                        {
                            failedAttempts = dr["FailedLoginAttempts"] == DBNull.Value ? 0 : Convert.ToInt32(dr["FailedLoginAttempts"]);

                            lockoutUntil = dr["LockoutUntil"] == DBNull.Value ? null : Convert.ToDateTime(dr["LockoutUntil"]);
                        }
                    }
                }

                // ========================================================
                // LOGIN ATTEMPT / LOCKOUT CHECK
                // ONLY WHEN ENABLED IN CONFIG
                // ========================================================
                if (enableLoginAttempts)
                {
                    // ====================================================
                    // CHECK ACTIVE LOCKOUT
                    // ====================================================
                    if (lockoutUntil.HasValue && lockoutUntil.Value > DateTime.Now)
                    {
                        TimeSpan remaining = lockoutUntil.Value - DateTime.Now;

                        int remainingMinutes = Math.Max(1, (int)Math.Ceiling(remaining.TotalMinutes));

                        ViewBag.Error = $"Account is locked. Please try again after {remainingMinutes} minute(s).";

                        return View();
                    }

                    // ====================================================
                    // LOCKOUT EXPIRED
                    // ====================================================
                    if (lockoutUntil.HasValue && lockoutUntil.Value <= DateTime.Now)
                    {
                        string unlockQuery = @"UPDATE MST_USER_DEMO SET FailedLoginAttempts = 0, LockoutUntil = NULL WHERE Code = @UserId";

                        using (SqlCommand unlockCmd = new SqlCommand(unlockQuery, con))
                        {
                            unlockCmd.Parameters.Add("@UserId", SqlDbType.Int).Value = userId;

                            unlockCmd.ExecuteNonQuery();
                        }

                        failedAttempts = 0;
                    }
                }

                // ========================================================
                // PASSWORD VALIDATION
                // ========================================================
                bool passwordValid = false;

                try
                {
                    string checkPass = _encryptionService.Decrypt(storedPassword);
                    passwordValid = checkPass == Password;
                }
                catch
                {
                    passwordValid = false;
                }

                // ========================================================
                // WRONG PASSWORD
                // ========================================================
                if (!passwordValid)
                {
                    // ====================================================
                    // ONLY PROCESS FAILED ATTEMPTS WHEN ENABLED
                    // ====================================================
                    if (enableLoginAttempts)
                    {
                        failedAttempts++;

                        // =================================================
                        // MAX FAILED ATTEMPTS REACHED
                        // =================================================
                        if (failedAttempts >= maxLoginAttempts)
                        {
                            string lockQuery = @" UPDATE MST_USER_DEMO SET FailedLoginAttempts = @FailedAttempts, LockoutUntil = DATEADD( MINUTE, @LockoutMinutes, GETDATE()) WHERE Code = @UserId";

                            using (SqlCommand lockCmd = new SqlCommand(lockQuery, con))
                            {
                                lockCmd.Parameters.Add("@FailedAttempts", SqlDbType.Int).Value = maxLoginAttempts;

                                lockCmd.Parameters.Add("@LockoutMinutes", SqlDbType.Int).Value = lockoutMinutes;

                                lockCmd.Parameters.Add("@UserId", SqlDbType.Int).Value = userId;

                                lockCmd.ExecuteNonQuery();
                            }

                            // =================================================
                            // LOG LOCKOUT
                            // =================================================
                            try
                            {
                                _activityLogger.LogActivity(userId, roleCode, "LOGIN_FAILED_LOCKOUT", "Account", "Login", "/Account/Login", HttpContext.Connection.RemoteIpAddress?.ToString(), Request.Headers["User-Agent"].ToString());
                            }
                            catch
                            {
                                // Do not expose logging failure
                            }

                            ViewBag.Error = $"Account is locked. Please try again after {lockoutMinutes} minutes.";

                            return View();
                        }

                        // =================================================
                        // UPDATE FAILED ATTEMPT COUNT
                        // =================================================
                        string failedQuery = @"UPDATE MST_USER_DEMO SET FailedLoginAttempts = @FailedAttempts WHERE Code = @UserId";

                        using (SqlCommand failedCmd = new SqlCommand(failedQuery, con))
                        {
                            failedCmd.Parameters.Add("@FailedAttempts", SqlDbType.Int).Value = failedAttempts;

                            failedCmd.Parameters.Add("@UserId", SqlDbType.Int).Value = userId;

                            failedCmd.ExecuteNonQuery();
                        }
                    }

                    // ====================================================
                    // LOG FAILED LOGIN
                    // ====================================================
                    try
                    {
                        _activityLogger.LogActivity(userId, roleCode, "LOGIN_FAILED", "Account", "Login", "/Account/Login", HttpContext.Connection.RemoteIpAddress?.ToString(), Request.Headers["User-Agent"].ToString());
                    }
                    catch
                    {
                        // Do not expose logging failure
                    }

                    // ====================================================
                    // GENERIC ERROR
                    // ====================================================
                    ViewBag.Error = "Invalid Email Or Password";
                    return View();
                }

                // ========================================================
                // SUCCESSFUL LOGIN
                // ONLY RESET ATTEMPTS WHEN ATTEMPT CONTROL IS ENABLED
                // ========================================================
                if (enableLoginAttempts)
                {
                    string resetQuery = @" UPDATE MST_USER_DEMO SET FailedLoginAttempts = 0, LockoutUntil = NULL WHERE Code = @UserId";

                    using (SqlCommand resetCmd = new SqlCommand(resetQuery, con))
                    {
                        resetCmd.Parameters.Add("@UserId", SqlDbType.Int).Value = userId;

                        resetCmd.ExecuteNonQuery();
                    }
                }

                // ========================================================
                // GET MENU / PAGE FOR ROLE
                // ========================================================
                using (SqlCommand pageCmd = new SqlCommand("DashboardGetMenu", con))
                {
                    pageCmd.CommandType = CommandType.StoredProcedure;

                    pageCmd.Parameters.Add("@RoleCode", SqlDbType.Int).Value = roleCode;

                    pageCmd.Parameters.Add("@PageCode", SqlDbType.Int).Value = 0;

                    using (SqlDataReader pageReader = pageCmd.ExecuteReader())
                    {
                        if (!pageReader.Read())
                        {
                            ViewBag.Error = "No page assigned to this role.";

                            return View();
                        }

                        string controller = pageReader["CONTROLLER"]?.ToString();

                        string action = pageReader["ACTION_NAME"]?.ToString();

                        // =================================================
                        // GENERATE TOKEN
                        // =================================================
                        string authToken = _authTokenService.GenerateToken(userId, roleCode);

                        // =================================================
                        // ACTIVITY LOG
                        // =================================================
                        try
                        {
                            _activityLogger.LogActivity(userId, roleCode, "LOGIN", "Account", "Login", "/Account/Login", HttpContext.Connection.RemoteIpAddress?.ToString(), Request.Headers["User-Agent"].ToString());
                        }
                        catch
                        {
                            // Do not expose logging failure
                        }

                        // =================================================
                        // STORE USER ID IN SESSION
                        // =================================================
                        HttpContext.Session.SetString("UserId", userId.ToString());

                        // =================================================
                        // ENCRYPT USER ID
                        // =================================================
                        string encryptedUserId = _encryptionService.Encrypt(userId.ToString());

                        // =================================================
                        // ENCRYPT ROLE CODE
                        // =================================================
                        string encryptedRoleCode = _encryptionService.Encrypt(roleCode.ToString());

                        // =================================================
                        // SEND VALUES TO LOGIN VIEW
                        // =================================================
                        ViewBag.UserId = encryptedUserId;
                        ViewBag.RoleCode = encryptedRoleCode;
                        ViewBag.Controller = controller;
                        ViewBag.Action = action;
                        ViewBag.AuthToken = authToken;

                        return View();
                    }
                }
            }
        }

        [HttpGet]
        public JsonResult CheckMailExist(string EMail)
        {
            var data = new List<object>();
            string query = @"SELECT EMail, ContactNo, PageName, OTPEmail, OTP_Request FROM Mst_User_Demo WHERE EMail = @EMail";
            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@EMail", EMail ?? "");
                    con.Open();
                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                email = rdr["EMail"]?.ToString(),
                                contactno = rdr["ContactNo"]?.ToString(),
                                pagename = rdr["PageName"]?.ToString(),
                                otpemail = rdr["OTPEmail"]?.ToString(),
                                otprequest = rdr["OTP_Request"]?.ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }

        [HttpPost]
        public async Task<IActionResult> OTPRequest(string strMobNo, string GetOTP, string HiddenstrMobNo, string strMail)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(strMobNo))
                {
                    return Json(new
                    {
                        success = false,
                        message = "Mobile number is required."
                    });
                }

                if (string.IsNullOrWhiteSpace(GetOTP))
                {
                    return Json(new
                    {
                        success = false,
                        message = "OTP is required."
                    });
                }

                string message = "This is your one-time password OTP " + GetOTP + " For the Dashboard login, Team Thanks Bhoparias ALARM MONITORING AND RESPONSE SERVICES PVT LTD";

                string url = "http://digimoit.com/api/SmsApi/SendSingleApi" + "?UserID=VProtectIndia" + "&Password=Del%40123456" + "&SenderID=SAMRSP" + "&Phno=" + Uri.EscapeDataString(strMobNo) + "&Msg=" + Uri.EscapeDataString(message) + "&EntityID=1701158053211859290" + "&TemplateID=1707171576362019640";

                using HttpResponseMessage response = await _httpClient.GetAsync(url);

                string responseText = await response.Content.ReadAsStringAsync();

                if (!response.IsSuccessStatusCode)
                {
                    return Json(new
                    {
                        success = false,
                        message = "Unable to send OTP.",
                        response = responseText
                    });
                }

                return Json(new
                {
                    success = true,
                    message = "OTP Sent To :" + HiddenstrMobNo
                });
            }
            catch (Exception ex)
            {
                return Json(new
                {
                    success = false,
                    message = "Error while sending OTP.",
                    error = ex.Message
                });
            }
        }

        // ============================================================
        // LOGOUT
        // ============================================================
        [HttpGet]
        public IActionResult Logout()
        {
            HttpContext.Session.Clear();

            // Delete authentication cookie if you are using authentication
            HttpContext.Response.Cookies.Delete(".AspNetCore.Cookies");

            // Prevent browser caching of authenticated pages
            Response.Headers["Cache-Control"] = "no-cache, no-store, must-revalidate";
            Response.Headers["Pragma"] = "no-cache";
            Response.Headers["Expires"] = "0";
            return Json(new
            {
                success = true,
                message = "Logout successful"
            });
        }
    }
}

