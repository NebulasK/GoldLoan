using DocumentFormat.OpenXml.Spreadsheet;
using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
    public class DashboardQCController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;

        public DashboardQCController(ClientService clientService, IConfiguration configuration)
        {
            _clientService = clientService;
            _configuration = configuration;
        }

        // List Page Routing
        public IActionResult DashboardQC()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/QC/DashboardQC.cshtml");
        }

        [HttpGet]
        public JsonResult getStatusClient_siteQc_MultiDVR(string Client_site)
        {
            var data = new List<object>();

            string conStr = _configuration.GetConnectionString("HealthConnection");

            using (SqlConnection con = new SqlConnection(conStr))
            using (SqlCommand cmd = new SqlCommand("GetLoadDVRStatusClient_siteNQc_MultiDVR", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@Client_site", Client_site);

                con.Open();

                var result = cmd.ExecuteScalar()?.ToString();

                return Json(result);

            }
        }

        
        [HttpGet]
        public JsonResult LoadDvrReport_ForQCDashboard_MultiDVR(string Status, string Client_site)
        {
            var data = new List<object>();

            string conStr = _configuration.GetConnectionString("HealthConnection");

            using (SqlConnection con = new SqlConnection(conStr))
            using (SqlCommand cmd = new SqlCommand("GetDVRReport_ForQCDashboard_MultiDVR", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@Status", Status);

                con.Open();

                using (SqlDataReader rdr = cmd.ExecuteReader())
                {
                    while (rdr.Read())
                    {
                        data.Add(new
                        {
                            SRNO = rdr["Srno1"].ToString(),
                            CLIENTNAME = rdr["ClientName"].ToString(),
                            LOCATION = rdr["Location"].ToString(),
                            DVRNAME = rdr["DVR_Name"].ToString(),
                            DVRIP = rdr["DVRIP"].ToString(),
                            HODSTATUS = rdr["HDDStatus1"].ToString(),
                            LASTLOGINSUCESS = rdr["Last_Login_Sucess1"].ToString(),
                            LASTPANELSUCESS = rdr["Last_Panel_Success1"].ToString(),
                            LASTUPDATE = rdr["LastUpdate1"].ToString(),
                            ALTERNATEDVRIP = rdr["Alternate_DVRIP_1"].ToString(),
                            CURRENTDVRIP = rdr["Current_DVRIP"].ToString(),
                            BRANCHCODE = rdr["Branch_Code"].ToString(),
                            STATENAME = rdr["StateName"].ToString(),
                            ZONE = rdr["Zone"].ToString()
                            
                        });
                    }
                }
            }
            return Json(data);
        }
    }
}
