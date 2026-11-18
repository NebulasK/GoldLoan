using DocumentFormat.OpenXml.Spreadsheet;
using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using Microsoft.AspNetCore.Rewrite;
using System.Data;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
    public class UserListController : Controller
    {

        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;
        private readonly EncryptionService _encryptionService;

        public UserListController(ClientService clientService, IConfiguration configuration, EncryptionService encryptionService)
        {
            _clientService = clientService;
            _configuration = configuration;
            _encryptionService = encryptionService;

        }
        public IActionResult UserList()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/Configuration/UserList.cshtml");
        }

        public IActionResult UserAdd()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/Configuration/UserAdd.cshtml");
        }

        public IActionResult UserEdit()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/Configuration/UserEdit.cshtml");
        }

        [HttpGet]
        public JsonResult GetListUserData()
        {
            var data = new List<object>();

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand("GetUserData", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.CommandTimeout = 300; // 5 minutes
                    con.Open();

                    SqlDataReader rdr = cmd.ExecuteReader();

                    while (rdr.Read())
                    {
                        data.Add(new
                        {
                            Code = rdr["code"].ToString(),
                            FirstName = rdr["firstName"].ToString(),
                            LastName = rdr["lastName"].ToString(),
                            EMail = rdr["eMail"].ToString(),
                            ContactNo = rdr["contactNo"].ToString(),
                            CLIENT_NAME = rdr["clienT_NAME"].ToString()
                        });
                    }
                }
            }
            return Json(data);
        }

        [HttpGet]
        public JsonResult GetUserList()
        {
            var data = new List<object>();
            string query = @"select * from MST_USERTYPE ORDER BY UserType";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.CommandType = CommandType.Text;
                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                SrNo = rdr["srNo"].ToString(),
                                UserType = rdr["userType"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }

        [HttpGet]
        public JsonResult GetRoleList()
        {
            var data = new List<object>();
            string query = @"select * from MST_ROLES ORDER BY RoleName";
            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.CommandType = CommandType.Text;
                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                Code = rdr["code"].ToString(),
                                RoleName = rdr["roleName"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }

        [HttpGet]
        public JsonResult GetZoneList()
        {
            var data = new List<object>();

            string query = @"select * from MST_Zone order by Code";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.CommandType = CommandType.Text;

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                Code = rdr["code"].ToString(),
                                Zone = rdr["zone"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }

        [HttpPost]
        public JsonResult AddUser(string FirstName, string LastName, string EMail, string ContactNo, int UserType, int Role_Code, string Zone, string ClientCode)
        {
            try
            {
                using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
                {
                    con.Open();
                    string password = _encryptionService.Encrypt("Secure@123");

                    using (SqlCommand cmd = new SqlCommand(@"INSERT INTO MST_USER ([FirstName], [LastName], [EMail], [ContactNo], [UserType], [Role_Code], [NewPassword],[Is_Active],[Zone], [ClientCode]) VALUES (@FirstName, @LastName, @EMail, @ContactNo, @UserType, @Role_Code, @password, 1,@Zone, @ClientCode)", con))

                    {
                        cmd.Parameters.AddWithValue("@FirstName", FirstName);
                        cmd.Parameters.AddWithValue("@LastName", LastName);
                        cmd.Parameters.AddWithValue("@EMail", EMail);
                        cmd.Parameters.AddWithValue("@ContactNo", ContactNo);
                        cmd.Parameters.AddWithValue("@ClientCode", ClientCode);
                        cmd.Parameters.AddWithValue("@UserType", UserType);
                        cmd.Parameters.AddWithValue("@password", password);
                        cmd.Parameters.AddWithValue("@Role_Code", Role_Code);
                        cmd.Parameters.AddWithValue("@Zone", Zone);
                        cmd.ExecuteNonQuery();
                    }
                }
                return Json(new
                {
                    success = true,
                    message = "User saved successfully."
                });
            }
            catch (Exception ex)
            {
                return Json(new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }

        [HttpGet]
        public JsonResult GetUserDetails(int code)
        {
            object user = null;

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                con.Open();
                SqlCommand cmd = new SqlCommand(@"SELECT * FROM MST_USER WHERE Code=@Code", con);
                cmd.Parameters.AddWithValue("@Code", code);
                SqlDataReader rdr = cmd.ExecuteReader();

                if (rdr.Read())
                {
                    user = new
                    {
                        Code = rdr["Code"],
                        FirstName = rdr["FirstName"].ToString(),
                        LastName = rdr["LastName"].ToString(),
                        EMail = rdr["EMail"].ToString(),
                        ContactNo = rdr["ContactNo"].ToString(),
                        UserType = rdr["UserType"],
                        Role_Code = rdr["Role_Code"],
                        Zone = rdr["Zone"]
                    };
                }
            }
            return Json(user);
        }

        [HttpPost]
        public JsonResult UpdateUser(int Code, string FirstName, string LastName, string EMail, string ContactNo, int UserType, int Role_Code, string Zone, string ClientCode)
        {
            try
            {
                using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
                {
                    con.Open();
                    SqlCommand cmd = new SqlCommand(@"UPDATE MST_USER SET FirstName=@FirstName, LastName=@LastName, EMail=@EMail, ContactNo=@ContactNo, UserType=@UserType, Role_Code=@Role_Code,Zone=@Zone, ClientCode=@ClientCode WHERE Code=@Code", con);

                    cmd.Parameters.AddWithValue("@Code", Code);
                    cmd.Parameters.AddWithValue("@FirstName", FirstName);
                    cmd.Parameters.AddWithValue("@LastName", LastName);
                    cmd.Parameters.AddWithValue("@EMail", EMail);
                    cmd.Parameters.AddWithValue("@ContactNo", ContactNo);
                    cmd.Parameters.AddWithValue("@UserType", UserType);
                    cmd.Parameters.AddWithValue("@Role_Code", Role_Code);
                    cmd.Parameters.AddWithValue("@Zone", Zone);
                    cmd.Parameters.AddWithValue("@ClientCode", ClientCode);
                    cmd.ExecuteNonQuery();
                }

                return Json(new
                {
                    success = true,
                    message = "User updated successfully."
                });
            }
            catch (Exception ex)
            {
                return Json(new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }

    }
}