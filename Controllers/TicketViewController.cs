using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
    public class TicketViewController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;

        public TicketViewController(ClientService clientService, IConfiguration configuration)
        {
            _clientService = clientService;
            _configuration = configuration;
        }
        public IActionResult TicketView()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/Views/TicketView.cshtml");
        }

        [HttpGet]
        public JsonResult GetTicketViewData(string fromDate, string toDate, string clientName, string alarmtype, string status, string multisingle, string alarmstatus)
        {
            var data = new List<object>();

            if (multisingle == "Multi")
            {
                status = $"'{status}'";
            }

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand("LoadTicketViewClient_site_test", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.CommandTimeout = 300; // 5 minutes
                    cmd.Parameters.AddWithValue("@StartDate", fromDate);
                    cmd.Parameters.AddWithValue("@EndDate", toDate);
                    cmd.Parameters.AddWithValue("@Alarm_Critic", 0);
                    cmd.Parameters.AddWithValue("@Client_site", clientName);
                    cmd.Parameters.AddWithValue("@ALARM_TYPE", alarmtype);
                    cmd.Parameters.AddWithValue("@Status", status);
                    cmd.Parameters.AddWithValue("@MultiSingle", multisingle);
                    cmd.Parameters.AddWithValue("@ALARM_STATUS", alarmstatus);

                    con.Open();

                    SqlDataReader rdr = cmd.ExecuteReader();

                    while (rdr.Read())
                    {
                        data.Add(new
                        {
                            ID = rdr["ID"].ToString(),
                            LOCATION = rdr["LOCATION"].ToString(),
                            BranchCode = rdr["Branch_Code"].ToString(),
                            ALERT_TYPE = rdr["ALERT_TYPE"].ToString(),
                            TicketDateTime = rdr["STARTDATETIME"].ToString(),
                            TicketReceiveDateTime = rdr["TicketReceieveDateTime"].ToString(),
                            CloseDateTime = rdr["STATUS_DATETIME"].ToString(),
                            DVR_IP = rdr["DVR_IP"].ToString(),
                            AlarmStatus = rdr["ALARM_STATUS"].ToString(),
                            REMARK = rdr["REMARK"].ToString(),
                            TICKET_ID = rdr["TICKET_ID"].ToString()
                        });
                    }
                }
            }

            return Json(data);
        }
    }
}
