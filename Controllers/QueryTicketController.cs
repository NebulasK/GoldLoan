using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;
using System.Xml.Linq;

namespace ICMS.Controllers
{
    public class QueryTicketController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;

        public QueryTicketController(ClientService clientService, IConfiguration configuration)
        {
            _clientService = clientService;
            _configuration = configuration;
        }
        public IActionResult QueryTicket()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/Views/QueryTicket.cshtml");
        }

        [HttpGet]
        public JsonResult GetATMList(string clientSite)
        {
            var data = new List<object>();

            string query = @"SELECT Srno,DVR_IP,[ATM 1 ID] AS ATMID FROM Panels WHERE [ATM 1 ID] IS NOT NULL AND [ATM 1 ID] <> '' AND UnderMaintainance <> 'Dismantle' AND CLIENT_SITE = @ClientSite ORDER BY SiteName";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.CommandType = CommandType.Text;
                    cmd.Parameters.AddWithValue("@ClientSite", clientSite);

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                DVR_IP = rdr["DVR_IP"].ToString(),
                                ATMID = rdr["ATMID"].ToString(),
                                SRNO = rdr["Srno"].ToString()
                            });
                        }
                    }
                }
            }

            return Json(data);
        }

        [HttpGet]
        public JsonResult GetSiteNameList(string clientSite)
        {
            var data = new List<object>();

            string query = @"select Srno,SiteName,DVR_IP from Panels where  CLIENT_SITE = @ClientSite and UnderMaintainance not in('Dismantle') order by SiteName";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.CommandType = CommandType.Text;
                    cmd.Parameters.AddWithValue("@ClientSite", clientSite);

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                SiteName = rdr["SiteName"].ToString(),
                                DVR_IP = rdr["DVR_IP"].ToString(),
                                SRNO = rdr["Srno"].ToString()
                            });
                        }
                    }
                }
            }

            return Json(data);
        }

        [HttpGet]
        public JsonResult GetAlarmList(string clientSite)
        {
            var data = new List<object>();

            string query = @"select distinct ALERT_TYPE  from ALARM_DETAIL where Client_Site = @ClientSite Order by ALERT_TYPE";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.CommandType = CommandType.Text;
                    cmd.Parameters.AddWithValue("@ClientSite", clientSite);

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                ALERT_TYPE = rdr["ALERT_TYPE"].ToString()
                            });
                        }
                    }
                }
            }

            return Json(data);
        }

        [HttpGet]
        public JsonResult GetQueryTicketData(string fromDate, string toDate, string alerttype, string dvrip, string clientName)
        {
            var data = new List<object>();

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand("LoadTicketView_Sitewise", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.CommandTimeout = 300; // 5 minutes
                    cmd.Parameters.AddWithValue("@StartDate", fromDate);
                    cmd.Parameters.AddWithValue("@EndDate", toDate);
                    cmd.Parameters.AddWithValue("@ALERT_TYPE", alerttype);
                    cmd.Parameters.AddWithValue("@DVR_IP", dvrip);
                    cmd.Parameters.AddWithValue("@Client_site", clientName);

                    con.Open();

                    SqlDataReader rdr = cmd.ExecuteReader();

                    while (rdr.Read())
                    {
                        data.Add(new
                        {
                            ID = rdr["ID"].ToString(),
                            LOCATION = rdr["LOCATION"].ToString(),
                            ALERTTYPE = rdr["ALERT_TYPE"].ToString(),
                            STARTDATETIME = rdr["STARTDATETIME"].ToString(),
                            TICKETRECEIVEDATETIME = rdr["TicketReceieveDateTime"].ToString(),
                            STATUSDATETIME = rdr["STATUS_DATETIME"].ToString(),
                            DVRIP = rdr["DVR_IP"].ToString(),
                            PANELID = rdr["PANEL_ID"].ToString(),
                            REMARK = rdr["REMARK"].ToString(),
                            TICKETID = rdr["TICKET_ID"].ToString(),
                            CLOSEDBYUSER = rdr["ClosedBy_User"].ToString(),
                        });
                    }
                }
            }

            return Json(data);
        }
    }
}
