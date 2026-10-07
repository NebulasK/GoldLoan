using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;


namespace ICMS.Controllers
{
    public class SiteNetworkStatusController : Controller
    {

        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;


        public SiteNetworkStatusController(ClientService clientService, IConfiguration configuration)
        {
            _clientService = clientService;
            _configuration = configuration;
        }

        public IActionResult SiteNetworkStatus()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/Reports/SiteNetworkStatus.cshtml");
        }

        [HttpGet]
        public JsonResult GetLoadSiteNetworkStatusReportData(string clientCode, string month, string year)
        {
            var data = new List<object>();

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("HealthConnection")))
            {
                using (SqlCommand cmd = new SqlCommand("Get_DVROnlineOfflineStatus_Report", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@Month", month);
                    cmd.Parameters.AddWithValue("@Year", year);
                    cmd.Parameters.AddWithValue("@Type", 0);
                    cmd.Parameters.AddWithValue("@ClientName", clientCode);

                    con.Open();
                    SqlDataReader rdr = cmd.ExecuteReader();

                    while (rdr.Read())
                    {
                        data.Add(new
                        {
                            SiteName = rdr["SiteName"].ToString(),
                            Panel_Id = rdr["Panel_Id"].ToString(),
                            ATM1Id = rdr["ATM1Id"].ToString(),
                            TOT_ONLINE = rdr["TOT_ONLINE"],
                            TOT_OFFLINE = rdr["TOT_OFFLINE"],
                            Total_Scans = rdr["Total_Scans"],
                            ONLINE_PERC = rdr["ONLINE_PERC"],
                            OFFLINE_PERC = rdr["OFFLINE_PERC"]
                        });
                    }
                }
            }

            return Json(data);
        }
    }
}
