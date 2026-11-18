using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
    public class DVRHealthController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;

        public DVRHealthController(ClientService clientService, IConfiguration configuration)
        {
            _clientService = clientService;
            _configuration = configuration;
        }
        public IActionResult DVRHealthDashboard()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/Dashboard/DVRHealthDashboard.cshtml");
        }
        public IActionResult CameraMoreInfo()
        {
            return View("~/Views/Dashboard/CameraMoreInfo.cshtml");
        }

        public IActionResult HDDFailMoreInfo()
        {
            return View("~/Views/Dashboard/HDDFailMoreInfo.cshtml");
        }


        public IActionResult DVRTimeNotSYNCMoreInfo()
        {
            return View("~/Views/Dashboard/DVRTimeNotSYNCMoreInfo.cshtml");
        }

        [HttpGet]
        public JsonResult GetDVRHealthCountData(string clientCode)
        {
            string conStr = _configuration.GetConnectionString("CAMSConnection");

            using (SqlConnection con = new SqlConnection(conStr))
            using (SqlCommand cmd = new SqlCommand("DVRHealth_Block_Count", con))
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
                    cameraOnline = data[3],
                    cameraOffline = data[4],
                    hddFail = data[5],
                    dvrTimeNotSYNC = data[6],
                });
            }
        }

        [HttpGet]
        public JsonResult GetSiteNetworkStatus(int month, int year, string clientName)
        {
            string conStr = _configuration.GetConnectionString("HealthConnection");

            using (SqlConnection con = new SqlConnection(conStr))
            using (SqlCommand cmd = new SqlCommand("Get_DVROnlineOfflineStatus_Report", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@Month", month);
                cmd.Parameters.AddWithValue("@Year", year);
                cmd.Parameters.AddWithValue("@Type", 0);
                cmd.Parameters.AddWithValue("@ClientName", clientName);

                con.Open();

                using (SqlDataReader dr = cmd.ExecuteReader())
                {
                    var list = new List<object>();
                    while (dr.Read())
                    {
                        list.Add(new
                        {
                            siteName = dr["SiteName"].ToString(),
                            onlinePerc = Convert.ToDecimal(dr["ONLINE_PERC"])
                        });
                    }
                    return Json(list);
                }
            }
        }

        [HttpGet]
        public JsonResult GetSiteNetworkChart(string clientCode)
        {
            string conStr = _configuration.GetConnectionString("HealthConnection");
            var panel = new List<object>();
            using (SqlConnection con = new SqlConnection(conStr))
            using (SqlCommand cmd = new SqlCommand("LoadDVRPieChart", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@Client_site", clientCode);
                con.Open();

                using (SqlDataReader rdr = cmd.ExecuteReader())
                {
                    while (rdr.Read())
                    {
                        decimal value = Convert.ToDecimal(rdr["PanelCount"]);
                        string status = rdr["Status"].ToString();
                        panel.Add(new { value, status });
                    }
                }
            }
            return Json(new
            {
                panel
            });
        }

        [HttpGet]
        public JsonResult GetSiteOnOfflineTable(int month, int year, string clientCode)
        {
            string conStr = _configuration.GetConnectionString("HealthConnection");
            DataTable dt = new DataTable();

            using (SqlConnection con = new SqlConnection(conStr))
            using (SqlCommand cmd = new SqlCommand("getReport_IDFC_Pivot_MultiDVR", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@Month", month);
                cmd.Parameters.AddWithValue("@Year", year);
                cmd.Parameters.AddWithValue("@Client_Site", clientCode);

                using (SqlDataAdapter da = new SqlDataAdapter(cmd))
                {
                    da.Fill(dt);
                }
            }

            var result = dt.AsEnumerable().Select(row => dt.Columns.Cast<DataColumn>().ToDictionary(col => col.ColumnName, col => row[col] == DBNull.Value ? null : row[col])).ToList();
            return Json(result);
        }

        [HttpGet]
        public JsonResult GetCameraMoreInfoData(string Status, string ClientName)
        {
            var data = new List<object>();

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("HealthConnection")))
            {
                using (SqlCommand cmd = new SqlCommand("GetCameraOnlineOfflineDetail", con))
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
                            SiteName = rdr["SiteName"].ToString(),
                            ATM1ID = rdr["ATM1ID"].ToString(),
                            ChannelNo = rdr["ChannelNo"].ToString(),
                            Last_Recording_Date = rdr["Last_Recording_Date"].ToString(),
                            Oldest_Recording_Date = rdr["Oldest_Recording_Date"].ToString()
                        });
                    }
                }
            }
            return Json(data);
        }

        [HttpGet]
        public JsonResult GetHDDMoreInfoData(string Status, string ClientName)
        {
            var data = new List<object>();

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("HealthConnection")))
            {
                using (SqlCommand cmd = new SqlCommand("GetDetails_PanelStatusN_MultiDVR", con))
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
                            SiteName = rdr["siteName"].ToString(),
                            ATM1ID = rdr["atM1ID"].ToString(),
                            HDDStatus1 = rdr["hddStatus1"].ToString(),
                            Last_Login_Sucess = rdr["last_Login_Sucess"].ToString(),
                            LastUpdate = rdr["lastUpdate"].ToString()
                        });
                    }
                }
            }
            return Json(data);
        }

        [HttpGet]
        public JsonResult DVRTimeNotSYNCMoreInfoData(string Status, string ClientName)
        {
            var data = new List<object>();

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("HealthConnection")))
            {
                using (SqlCommand cmd = new SqlCommand("GetDetails_PanelStatusN_MultiDVR", con))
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
                            SiteName = rdr["siteName"].ToString(),
                            ATM1ID = rdr["atM1ID"].ToString(),
                            LastUpdate = rdr["lastUpdate"].ToString(),
                            DVRDateTime = rdr["dvrDateTime"].ToString(),
                            Diff = rdr["diff"].ToString()
                        });
                    }
                }
            }
            return Json(data);
        }
    }
}