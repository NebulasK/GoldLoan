using DocumentFormat.OpenXml.EMMA;
using DocumentFormat.OpenXml.Office2010.Excel;
using DocumentFormat.OpenXml.Spreadsheet;
using DocumentFormat.OpenXml.Wordprocessing;
using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;
using System.Net;

namespace ICMS.Controllers
{
    public class PiramalDataChartController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;

        public PiramalDataChartController(ClientService clientService, IConfiguration configuration)
        {
            _clientService = clientService;
            _configuration = configuration;
        }

        // List Page Routing
        public IActionResult PiramalDataChart()
        {
            ViewBag.ClientList = _clientService.GetClients();
            return View("~/Views/views/PiramalDataChart.cshtml");
        }

        [HttpGet]
        public JsonResult LoadBranchComboAsClient(string Client_site)
        {
            var data = new List<object>();

            string query = @"select SrNo, SiteName,DVR_IP,DVR_Port,Panel_ID,Panel_IP,[ATM 1 ID] as Branch_Code,NoofCamera,ActiveCameras,IsNull([Contact Number],'') as ContactNumber  from Panels where (Branch_Code != null or Branch_Code !='' ) and UnderMaintainance not in('Dismantle') and CLIENT_SITE = @Client_site order by SiteName";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@Client_site", Client_site);

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                DVRIP = rdr["DVR_IP"].ToString(),
                                BRANCHCODE = rdr["Branch_Code"].ToString()
                            });
                        }
                    }
                }
            }

            return Json(data);
        }

        [HttpGet]
        public JsonResult LoadAlarmClientWise(string Client_Site)
        {
            var data = new List<object>();

            string query = @"select distinct ALERT_TYPE  from ALARM_DETAIL where Client_Site= @Client_site Order by ALERT_TYPE";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@Client_site", Client_Site);

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                ALERTTYPE = rdr["ALERT_TYPE"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }


        [HttpGet]
        public JsonResult LoadAlarmClientDVRIPWise(string Client_Site)
        {
            var data = new List<object>();

            string query = @"select distinct(ALERT_TYPE) from(select distinct(Alarm_Name) as ALERT_TYPE from AlarmMasterDetail where Client_Site = @Client_Site  union select distinct(Alarm_Name) as ALERT_TYPE from AlarmMasterDetailPanel where Client_Site= @Client_Site)tmp";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@Client_site", Client_Site);

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                ALERTTYPE = rdr["ALERT_TYPE"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }

        [HttpGet]
        public JsonResult LoadTicketView_Sitewise(string StartDate, string EndDate, string ALERT_TYPE, string DVR_IP, string Client_site)
        {
            var data = new List<object>();

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand("LoadTicketView_Sitewise_Old", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    cmd.Parameters.AddWithValue("@StartDate", StartDate);
                    cmd.Parameters.AddWithValue("@EndDate", EndDate);
                    cmd.Parameters.AddWithValue("@ALERT_TYPE", ALERT_TYPE);
                    cmd.Parameters.AddWithValue("@DVR_IP", DVR_IP);
                    cmd.Parameters.AddWithValue("@Client_site", Client_site);

                    con.Open();

                    SqlDataReader rdr = cmd.ExecuteReader();

                    while (rdr.Read())
                    {
                        data.Add(new
                        {
                            ID = rdr["ID"].ToString(),
                            LOCATION = rdr["LOCATION"].ToString(),
                            ADDRESS = rdr["ADDRESS"].ToString(),
                            ALERTTYPE = rdr["ALERT_TYPE"].ToString(),
                            START = rdr["START"].ToString(),
                            STARTDATETIME = rdr["STARTDATETIME"].ToString(),
                            TICKETRECEIEVEDATETIME = rdr["TicketReceieveDateTime"].ToString(),
                            STATUSDATETIME = rdr["STATUS_DATETIME"].ToString(),
                            DVRIP = rdr["DVR_IP"].ToString(),
                            PANELID = rdr["PANEL_ID"].ToString(),
                            REMARK = rdr["REMARK"].ToString(),
                            TICKETID = rdr["TICKET_ID"].ToString(),
                            CLOSEDBYUSER = rdr["ClosedBy_User"].ToString()
                        });
                    }
                }
            }
            return Json(data);
        }
    }
}
