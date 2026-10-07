using DocumentFormat.OpenXml.EMMA;
using DocumentFormat.OpenXml.Office2010.Excel;
using DocumentFormat.OpenXml.Spreadsheet;
using DocumentFormat.OpenXml.Wordprocessing;
using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;
using System.Globalization;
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
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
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

        // ============================================================
        // PAGE
        // ============================================================

        [HttpGet]
        public IActionResult Index(string ip, string ticketid, string tickettime, string alarmtype)
        {
            ViewBag.Ip = ip;
            ViewBag.TicketId = ticketid;
            ViewBag.TicketTime = tickettime;
            ViewBag.AlarmType = alarmtype;
            return View();
        }


        // ============================================================
        // GET TICKET DETAILS + DVR IMAGES
        // ============================================================

        [HttpGet]
        public IActionResult GetVideoVerification(string ip, string ticketid, string tickettime, string alarmtype)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(ticketid))
                {
                    return Json(new
                    {
                        success = false,
                        message = "Ticket ID is required."
                    });
                }

                // ----------------------------------------------------
                // Parse Ticket Time
                // ----------------------------------------------------

                DateTime parsedTicketTime;
                if (!TryParseTicketTime(tickettime, out parsedTicketTime))
                {
                    parsedTicketTime = DateTime.Now;
                }

                // ----------------------------------------------------
                // Get Comments + Status
                // ----------------------------------------------------
                string comments = "";
                string status = "";

                using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
                {
                    con.Open();
                    string sql = "";
                    if (alarmtype == "V" || alarmtype == "N")
                    {
                        sql = @"SELECT TOP 1 ID, DVR_IP, REMARK, ALARM_STATUS FROM ALARM_DETAIL WHERE TICKET_ID = @TicketID";
                    }
                    else if (alarmtype == "S")
                    {
                        sql = @"SELECT TOP 1 ID, DVR_IP, REMARK, ALARM_STATUS FROM ALARM_DETAIL_SERVICE WHERE TICKET_ID = @TicketID";
                    }
                    else
                    {
                        return Json(new
                        {
                            success = false,
                            message = "Invalid alarm type."
                        });
                    }


                    using (SqlCommand command = new SqlCommand(sql, con))
                    {
                        command.Parameters.Add("@TicketID", SqlDbType.VarChar).Value = ticketid;
                        using (SqlDataReader reader = command.ExecuteReader())
                        {
                            if (reader.Read())
                            {
                                comments = reader["REMARK"]?.ToString() ?? "";
                                status = reader["ALARM_STATUS"]?.ToString() ?? "";
                            }
                        }
                    }
                }

                // ----------------------------------------------------
                // Get DVR Images
                // ----------------------------------------------------

                List<object> images = GetDvrImages(ticketid, parsedTicketTime);

                return Json(new
                {
                    success = true,
                    ticketId = ticketid,
                    ticketTime = parsedTicketTime.ToString("dd/MM/yyyy HH:mm:ss"),
                    status = status,
                    comments = comments,
                    images = images
                });
            }
            catch (Exception ex)
            {
                return Json(new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }


        // ============================================================
        // GET DVR IMAGES
        // ============================================================

        private List<object> GetDvrImages(string ticketId, DateTime ticketTime)
        {
            var images = new List<object>();

            string ticketDate = ticketTime.ToString("yyyyMMdd");

            // Same logic as old:
            // DVRImages-YYYYMMDD
            string tableName = "DVRImages-" + ticketDate;

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("DVRDATAConnection")))
            {
                con.Open();

                // Since table name is generated only from
                // yyyyMMdd, it cannot contain arbitrary user input.

                string sql = $@" SELECT PullDateTime, DvrImage FROM [{tableName}] WHERE TicketID = @TicketID  ORDER BY srNo ASC";

                using (SqlCommand command = new SqlCommand(sql, con))
                {
                    command.Parameters.Add("@TicketID", SqlDbType.VarChar).Value = ticketId;

                    using (SqlDataReader reader = command.ExecuteReader())
                    {
                        while (reader.Read())
                        {
                            if (reader["DvrImage"] == DBNull.Value)
                                continue;

                            byte[] imageBytes = (byte[])reader["DvrImage"];

                            string base64 = Convert.ToBase64String(imageBytes);
                            images.Add(new
                            {
                                pullDateTime = Convert.ToDateTime(reader["PullDateTime"]).ToString("dd/MM/yyyy HH:mm:ss"),
                                image = "data:image/jpeg;base64," + base64
                            });
                        }
                    }
                }
            }
            return images;
        }


        // ============================================================
        // UPDATE COMMENTS + STATUS
        // ============================================================

        [HttpPost]
        public IActionResult UpdateVideoVerification([FromBody] VideoVerificationUpdateModel model)
        {
            try
            {
                if (model == null)
                {
                    return Json(new
                    {
                        success = false,
                        message = "Invalid request."
                    });
                }

                if (string.IsNullOrWhiteSpace(model.TicketId))
                {
                    return Json(new
                    {
                        success = false,
                        message = "Ticket ID is required."
                    });
                }

                if (string.IsNullOrWhiteSpace(model.Comments))
                {
                    return Json(new
                    {
                        success = false,
                        message = "Comments cannot be blank."
                    });
                }

                using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
                {
                    con.Open();
                    string sql;

                    // ------------------------------------------------
                    // V / N
                    // ------------------------------------------------

                    if (model.AlarmType == "V" || model.AlarmType == "N")
                    {
                        sql = @"UPDATE ALARM_DETAIL SET REMARK = @Comments,ALARM_STATUS = @Status,STATUS_DATETIME = @CurrentTime WHERE TICKET_ID = @TicketID";
                    }

                    // ------------------------------------------------
                    // S
                    // ------------------------------------------------

                    else if (model.AlarmType == "S")
                    {
                        sql = @"UPDATE ALARM_DETAIL_SERVICE SET REMARK = @Comments, ALARM_STATUS = @Status,STATUS_DATETIME = @CurrentTime WHERE ID = @TicketID";
                    }

                    else
                    {
                        return Json(new
                        {
                            success = false,
                            message = "Invalid alarm type."
                        });
                    }

                    using (SqlCommand command = new SqlCommand(sql, con))
                    {
                        command.Parameters.Add("@Comments", SqlDbType.NVarChar).Value = model.Comments;
                        command.Parameters.Add("@Status", SqlDbType.VarChar).Value = model.Status;
                        command.Parameters.Add("@CurrentTime", SqlDbType.DateTime).Value = DateTime.Now;
                        command.Parameters.Add("@TicketID", SqlDbType.VarChar).Value = model.TicketId;

                        int rows = command.ExecuteNonQuery();

                        if (rows == 0)
                        {
                            return Json(new
                            {
                                success = false,
                                message = "No ticket record was updated."
                            });
                        }
                    }
                }
                return Json(new
                {
                    success = true,
                    message = "Comments Updated Successfully !!!"
                });
            }
            catch (Exception ex)
            {
                return Json(new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }

        // ============================================================
        // TICKET TIME PARSER
        // ============================================================

        private bool TryParseTicketTime(string value, out DateTime result)
        {
            result = DateTime.MinValue;
            if (string.IsNullOrWhiteSpace(value))
                return false;

            string[] formats = { "yyyyMMddHH:mm:ss", "yyyyMMddHHmmss", "yyyyMMddHH:mm:ss", };

            return DateTime.TryParseExact(value, formats, CultureInfo.InvariantCulture, DateTimeStyles.None, out result);
        }
    }

    // ================================================================
    // UPDATE MODEL
    // ================================================================

    public class VideoVerificationUpdateModel
    {
        public string TicketId { get; set; }
        public string AlarmType { get; set; }
        public string Comments { get; set; }
        public string Status { get; set; }
    }
}

