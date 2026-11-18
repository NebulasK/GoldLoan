using DocumentFormat.OpenXml.Spreadsheet;
using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;


namespace ICMS.Controllers
{
    public class NuvamaDashboardController : Controller
    {

        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;

        public NuvamaDashboardController(ClientService clientService, IConfiguration configuration)
        {
            _clientService = clientService;
            _configuration = configuration;
        }
        public IActionResult NuvamaDashboard()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/Dashboard/NuvamaDashboard.cshtml");
        }

        public IActionResult NuvamaMoreInfo()
        {
            return View("~/Views/Dashboard/NuvamaMoreInfo.cshtml");
        }

        public IActionResult FireMoreInfo()
        {
            return View("~/Views/Dashboard/FireMoreInfo.cshtml");
        }

        public IActionResult AccessControlMoreInfo()
        {
            return View("~/Views/Dashboard/AccessControlMoreInfo.cshtml");
        }

        [HttpGet]
        public JsonResult GetNuvamaDashboardCount(string clientCode)
        {
            string conStr = _configuration.GetConnectionString("CAMSConnection");
            using (SqlConnection con = new SqlConnection(conStr))
            using (SqlCommand cmd = new SqlCommand("NuvamaDashBoard_Block_Count", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@Client_site", clientCode);
                con.Open();
                var result = cmd.ExecuteScalar()?.ToString();
                var data = result.Split('|');

                return Json(new
                {
                    totalSites = data[0],
                    dvrOnline = data[1],
                    dvrOffline = data[2],
                    totalFireSites = data[3],
                    fireOnline = data[4],
                    fireOffline = data[5],
                    totalAccessSites = data[6],
                    accessOnline = data[7],
                    accessOffline = data[8]
                });
            }
        }

        [HttpGet]
        public JsonResult GetNuvamaMoreInfoData(string Status, string ClientName)
        {
            var data = new List<object>();

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("HealthConnection")))
            {
                using (SqlCommand cmd = new SqlCommand("GetDetails_PanelStatusN_ClientDashboard", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@Status", Status);
                    cmd.Parameters.AddWithValue("@Client_site", ClientName);
                    con.Open();

                    SqlDataReader rdr = cmd.ExecuteReader();

                    while (rdr.Read())
                    {
                        data.Add(new
                        {
                            siteName = rdr["SiteName"].ToString(),
                            ATM1ID = rdr["ATM1ID"].ToString(),
                            Panel_ID = rdr["Panel_ID"].ToString(),
                            LastUpdate = rdr["LastUpdate"].ToString()
                        });
                    }
                }
            }
            return Json(data);
        }

        [HttpGet]
        public JsonResult GetFirePanelMoreInfoData(string Status, string ClientName)
        {
            var data = new List<object>();

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("HealthConnection")))
            {
                using (SqlCommand cmd = new SqlCommand("GetDetails_PanelStatusN_MultiDVR_FirePanel", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@Status", Status);
                    cmd.Parameters.AddWithValue("@Client_site", ClientName);
                    con.Open();

                    SqlDataReader rdr = cmd.ExecuteReader();

                    while (rdr.Read())
                    {
                        data.Add(new
                        {
                            siteName = rdr["SiteName"].ToString(),
                            PanelIP = rdr["Panel_IP"].ToString(),
                            BranchCode = rdr["Branch_Code"].ToString(),
                            LastLogin = rdr["Last_Login_Sucess"].ToString(),
                            LastUpdate = rdr["LastUpdate"].ToString()
                        });
                    }
                }
            }
            return Json(data);
        }

        [HttpGet]
        public JsonResult GetAccessControlMoreInfoData(string Status, string ClientName)
        {
            var data = new List<object>();

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("HealthConnection")))
            {
                using (SqlCommand cmd = new SqlCommand("GetDetails_AccessControl_MultiDVR", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@Status", Status);
                    cmd.Parameters.AddWithValue("@Client_site", ClientName);
                    con.Open();

                    SqlDataReader rdr = cmd.ExecuteReader();

                    while (rdr.Read())
                    {
                        data.Add(new
                        {
                            siteName = rdr["SiteName"].ToString(),
                            PanelIP = rdr["Panel_IP"].ToString(),
                            BranchCode = rdr["Branch_Code"].ToString(),
                            LastLogin = rdr["Last_Login_Sucess"].ToString()
                        });
                    }
                }
            }
            return Json(data);
        }
    }
}