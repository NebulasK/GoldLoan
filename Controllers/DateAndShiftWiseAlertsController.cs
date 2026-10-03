using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
    public class DateAndShiftWiseAlertsController : Controller
    {
        private readonly IConfiguration _configuration;

        public DateAndShiftWiseAlertsController(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        // List Page Routing
        public IActionResult DateAndShiftWiseAlerts()
        {
            return View("~/Views/CMEDashboard/DateAndShiftWiseAlerts.cshtml");
        }

        [HttpGet]
        public JsonResult GetDayAndShiftwiseAlerts(string StartDate, string EndDate)
        {
            var data = new List<object>();

            string conStr = _configuration.GetConnectionString("CAMSConnection");

            using (SqlConnection con = new SqlConnection(conStr))
            using (SqlCommand cmd = new SqlCommand("GetDayAndShiftwiseAlerts", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.CommandTimeout = 300; // 5 minutes
                cmd.Parameters.AddWithValue("@StartDate", StartDate);
                cmd.Parameters.AddWithValue("@EndDate", EndDate);

                con.Open();

                using (SqlDataReader rdr = cmd.ExecuteReader())
                {
                    while (rdr.Read())
                    {
                        data.Add(new
                        {
                            DATE = rdr["Date"].ToString(),
                            SHIFTCOUNTS = rdr["ShiftCounts"].ToString()
                        });
                    }
                }

            }
            return Json(data);
        }
    }
}
