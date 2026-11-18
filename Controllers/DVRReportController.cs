using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
    public class DVRReportController : Controller
    {

        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;

        public DVRReportController(ClientService clientService, IConfiguration configuration)
        {
            _clientService = clientService;
            _configuration = configuration;
        }
        public IActionResult DVRReport()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/Reports/DVRReport.cshtml");
        }

        [HttpGet]
        public JsonResult GetDVRReportCountData(string clientCode)
        {
            string conStr = _configuration.GetConnectionString("CAMSConnection");

            using (SqlConnection con = new SqlConnection(conStr))
            using (SqlCommand cmd = new SqlCommand("DVRReport_Block_Count", con))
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
                    panelOffline = data[4]
                });
            }
        }

        [HttpGet]
        public JsonResult GetDVRReportData(string clientCode)
        {
            var data = new List<object>();

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("HealthConnection")))
            {
                using (SqlCommand cmd = new SqlCommand("GetDVRReport_MultiDVR", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@Client_site", clientCode);
                    con.Open();
                    SqlDataReader rdr = cmd.ExecuteReader();

                    while (rdr.Read())
                    {
                        data.Add(new
                        {
                            SrNo1 = rdr["srNo1"].ToString(),
                            Location = rdr["location"].ToString(),
                            DVR_Name = rdr["dvR_Name"].ToString(),
                            DVRIP = rdr["dvrip"].ToString(),
                            Panel_ID = rdr["panel_ID"].ToString(),
                            ATM1ID = rdr["atM1ID"].ToString(),
                            DVRStatus1 = rdr["dvrStatus1"].ToString(),
                            Panel_Status = rdr["panel_Status"].ToString(),
                            HDDStatus1 = rdr["hddStatus1"].ToString(),
                            Last_Login_Sucess = rdr["last_Login_Sucess"].ToString(),
                            Last_Panel_Success1 = rdr["last_Panel_Success1"].ToString(),
                            LastUpdate1 = rdr["lastUpdate1"].ToString(),
                            Alternate_DVRIP_1 = rdr["alternate_DVRIP_1"].ToString(),
                            Current_DVRIP = rdr["current_DVRIP"].ToString(),
                            Branch_Code = rdr["branch_Code"].ToString(),
                            StateName = rdr["stateName"].ToString(),
                            Zone = rdr["zone"].ToString(),
                            ATM2ID = rdr["atM2ID"].ToString(),
                            SiteId = rdr["siteId"].ToString(),
                            SiteId2 = rdr["siteId2"].ToString()
                        });
                    }
                }
            }
            return Json(data);
        }
    }
}