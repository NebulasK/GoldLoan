using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
    public class CMEDashboardController : Controller
    {
        private readonly IConfiguration _configuration;

        public CMEDashboardController( IConfiguration configuration)
        {
            _configuration = configuration;
        }

        // List Page Routing
        public IActionResult CMEDashboard()
        {
            return View("~/Views/CMEDashboard/CMEDashboard.cshtml");
        }


        [HttpGet]
        public JsonResult LoadUser()
        {
            var data = new List<object>();

            string query = @"select * from [User]";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.CommandType = CommandType.Text;

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                LOGIN = rdr["Login"].ToString(),
                                NAME = rdr["Name"].ToString()
                            });
                        }
                    }
                }
            }

            return Json(data);
        }



        [HttpGet]
        public JsonResult GetCMEReport_CMEDashboard(string User, string StartDate, string EndDate)
        {
            var data = new List<object>();

            string conStr = _configuration.GetConnectionString("CAMSConnection");

            using (SqlConnection con = new SqlConnection(conStr))
            using (SqlCommand cmd = new SqlCommand("CMEReportUserTicketCount_CMEDashboard", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@User", User);
                cmd.Parameters.AddWithValue("@StartDate", StartDate);
                cmd.Parameters.AddWithValue("@EndDate", EndDate);

                con.Open();

                using (SqlDataReader rdr = cmd.ExecuteReader())
                {
                    while (rdr.Read())
                    {
                        data.Add(new
                        {
                            SRNO = rdr["srno"].ToString(),
                            COUNT = rdr["Count"].ToString(),
                            CLOSEDBYUSER = rdr["ClosedBy_User"].ToString(),
                            NAME = rdr["Name"].ToString()
                        });
                    }
                }
            }
            return Json(data);
        }
    }
}
