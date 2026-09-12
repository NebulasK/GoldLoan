using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
    public class HourlyAlertsCountController : Controller
    {
        private readonly IConfiguration _configuration;

        public HourlyAlertsCountController( IConfiguration configuration)
        {
            _configuration = configuration;
        }

        // List Page Routing
        public IActionResult HourlyAlertsCount()
        {
            return View("~/Views/CMEDashboard/HourlyAlertsCount.cshtml");
        }

        [HttpGet]
        public JsonResult GetHourlyAlertsCount(string StartDate)
        {
            var data = new List<object>();

            string conStr = _configuration.GetConnectionString("CAMSConnection");

            using (SqlConnection con = new SqlConnection(conStr))
            using (SqlCommand cmd = new SqlCommand("GetHourlyAlertsCount", con))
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
                            HOUROFDAY = rdr["HourOfDay"].ToString(),
                            ALERTCOUNT = rdr["AlertCount"].ToString()
                        });
                    }
                }

            }
            return Json(data);
        }
    }
}
