using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
    public class AlertTypeSummaryController : Controller
    {
        private readonly IConfiguration _configuration;

        public AlertTypeSummaryController(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        // List Page Routing
        public IActionResult AlertTypeSummary()
        {
            return View("~/Views/CMEDashboard/AlertTypeSummary.cshtml");
        }


        [HttpGet]
        public JsonResult GetAlertSummary(string StartDate)
        {
            var data = new List<object>();

            string conStr = _configuration.GetConnectionString("CAMSConnection");

            using (SqlConnection con = new SqlConnection(conStr))
            using (SqlCommand cmd = new SqlCommand("GetAlertSummary", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@StartDate", StartDate);

                con.Open();

                using (SqlDataReader rdr = cmd.ExecuteReader())
                {
                    while (rdr.Read())
                    {
                        data.Add(new
                        {
                            ALERTTYPE = rdr["ALERT_TYPE"].ToString(),
                            COUNTALERT = rdr["count_alert"].ToString()
                        });
                    }
                }

            }
            return Json(data);
        }
    }
}
