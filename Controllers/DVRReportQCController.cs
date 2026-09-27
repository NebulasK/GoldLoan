using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
    public class DVRReportQCController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;

        public DVRReportQCController(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        // List Page Routing
        public IActionResult DVRReportQC()
        {
            return View("~/Views/QC/DVRReportQC.cshtml");
        }

        [HttpGet]
        public JsonResult LoadDvrReportQc_MultiDVR(string Client_site)
        {
            var data = new List<object>();

            string conStr = _configuration.GetConnectionString("HealthConnection");

            using (SqlConnection con = new SqlConnection(conStr))
            using (SqlCommand cmd = new SqlCommand("GetDVRReportQc_MultiDVR", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@Client_site", Client_site);

                con.Open();

                using (SqlDataReader rdr = cmd.ExecuteReader())
                {
                    while (rdr.Read())
                    {        
                        data.Add(new
                        {
                            SRNO = rdr["SrNo1"].ToString(),
                            CLIENTSITE = rdr["Client_Site1"].ToString(),
                            LOCATION = rdr["Location"].ToString(),
                            DVRIP = rdr["DVRIP"].ToString(),
                            DVRSTATUS = rdr["DVRStatus1"].ToString(),
                            PANELSTATUS = rdr["Panel_Status"].ToString(),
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
