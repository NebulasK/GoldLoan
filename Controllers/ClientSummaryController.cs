using DocumentFormat.OpenXml.Spreadsheet;
using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;


namespace ICMS.Controllers
{
    public class ClientSummaryController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;

        public ClientSummaryController(ClientService clientService, IConfiguration configuration)
        {
            _clientService = clientService;
            _configuration = configuration;
        }

        public IActionResult ClientSummary()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/Dashboard/ClientSummary.cshtml");
        }

        public IActionResult CameraMoreInfo()
        {
            return View("~/Views/Dashboard/CameraMoreInfo.cshtml");
        }

        public IActionResult HDDFailMoreInfo()
        {
            return View("~/Views/Dashboard/HDDFailMoreInfo.cshtml");
        }

        public IActionResult PanelMoreInfo()
        {
            return View("~/Views/Dashboard/PanelMoreInfo.cshtml");
        }

        [HttpGet]
        public JsonResult GetClientSummaryCountData(string clientCode)
        {
            string conStr = _configuration.GetConnectionString("CAMSConnection");
            using (SqlConnection con = new SqlConnection(conStr))
            using (SqlCommand cmd = new SqlCommand("GetTotalClientSummaryCount", con))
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
                    panelOnline = data[3],
                    panelOffline = data[4],
                    hddFail = data[5],
                });
            }
        }

        [HttpGet]
        public JsonResult GetPanelMoreInfoData(string Status, string ClientName)
        {
            var data = new List<object>();
            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("HealthConnection")))
            {
                using (SqlCommand cmd = new SqlCommand("GetDetails_PanelStatus_ClientSummary", con))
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
                            SITENAME = rdr["SiteName"].ToString(),
                            ATMID = rdr["ATM1ID"].ToString(),
                            PANELID = rdr["Panel_ID"].ToString(),
                            PANELSTATUS = rdr["Panel_Status"].ToString()
                        });
                    }
                }
            }
            return Json(data);
        }
    }
}
