using ICMS.Filters;
using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using System.Data;
using System.Data.SqlClient;
using System.Diagnostics;
using System.Linq;
using System.Xml.Linq;
using ICMS.Filters;


namespace ICMS.Controllers
{
    //[TokenAuthorize]
    public class DashboardController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;

        public DashboardController(ClientService clientService,IConfiguration configuration)
        {
            _clientService = clientService;
            _configuration = configuration;
        }

        public IActionResult Index()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View();
        }
        public IActionResult BranchwiseCountDetails()
        {
            return View();
        }
        public IActionResult DVRMoreInfo()
        {
            return View();
        }
        public IActionResult CriticalAlarmsMoreInfo()
        {
            return View();
        }

        public IActionResult BranchOpenCloseMoreInfo()
        {
            return View();
        }

        [HttpGet]
        public JsonResult GetDashboardData(string clientCode)
        {
            string conStr = _configuration.GetConnectionString("CAMSConnection");

            using (SqlConnection con = new SqlConnection(conStr))
            using (SqlCommand cmd = new SqlCommand("DashBoard_Block_Count", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@Client_site", clientCode);

                con.Open();

                var result = cmd.ExecuteScalar()?.ToString();

                var data = result.Split('|');

                return Json(new
                {
                    totalSites = data[0],
                    dvrOnline = data[1],
                    dvrOffline = data[2],
                    criticalAlarms = data[3],
                    branchOpenClose = data[4]
                });
            }
        }

        [HttpGet]
        public JsonResult GetPieCharts(string clientCode)
        {
            string conStr = _configuration.GetConnectionString("CAMSConnection");

            var panel = new List<object>();
            var dvr = new List<object>();
            var alert = new List<object>();

            using (SqlConnection con = new SqlConnection(conStr))
            using (SqlCommand cmd = new SqlCommand("Dashboard_PieCharts", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@Client_site", clientCode);

                con.Open();

                using (SqlDataReader rdr = cmd.ExecuteReader())
                {
                    while (rdr.Read())
                    {
                        string type = rdr["ChartType"].ToString();
                        decimal value = Convert.ToDecimal(rdr["Value"]);
                        string status = rdr["Status"].ToString();

                        if (type == "Panel")
                            panel.Add(new { value, status });

                        else if (type == "DVR")
                            dvr.Add(new { value, status });

                        else if (type == "Alert")
                            alert.Add(new { value, status });
                    }
                }
            }

            return Json(new
            {
                panel,
                dvr,
                alert
            });
        }

        [HttpGet]
        public JsonResult GetLineChartData(string clientCode)
        {
            string conStr = _configuration.GetConnectionString("CAMSConnection");

            List<object> data = new List<object>();

            using (SqlConnection con = new SqlConnection(conStr))
            using (SqlCommand cmd = new SqlCommand("Dashboard_LineGraph", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@Client_site", clientCode);

                con.Open();

                using (SqlDataReader dr = cmd.ExecuteReader())
                {
                    while (dr.Read())
                    {
                        data.Add(new
                        {
                            Daynum = Convert.ToInt32(dr["Daynum"]),
                            TicketCount = Convert.ToInt32(dr["TicketCount"])
                        });
                    }
                }
            }

            return Json(data);
        }

        [HttpGet]
        public JsonResult GetDayWiseAlertChart(string clientCode)
        {
            string conStr = _configuration.GetConnectionString("CAMSConnection");

            List<object> data = new List<object>();

            using (SqlConnection con = new SqlConnection(conStr))
            using (SqlCommand cmd = new SqlCommand("LoadDayWisePieChart", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@Client_site", clientCode);

                con.Open();

                using (SqlDataReader dr = cmd.ExecuteReader())
                {
                    while (dr.Read())
                    {
                        data.Add(new
                        {
                            AlertType = dr["ALERT_TYPE"].ToString(),
                            AlarmCount = Convert.ToInt32(dr["Alarm_Count"])
                        });
                    }
                }
            }

            return Json(data);
        }

        [HttpGet]
        public JsonResult GetDayWiseTableData(string clientCode)
        {
            string conStr = _configuration.GetConnectionString("CAMSConnection");

            List<object> data = new List<object>();

            using (SqlConnection con = new SqlConnection(conStr))
            using (SqlCommand cmd = new SqlCommand("LoadDayWiseDataTable", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@Client_site", clientCode);

                con.Open();

                using (SqlDataReader dr = cmd.ExecuteReader())
                {
                    while (dr.Read())
                    {
                        data.Add(new
                        {
                            Location = dr["LOCATION"].ToString(),
                            DvrIp = dr["DVR_IP"].ToString(),
                            Closed = Convert.ToInt32(dr["Closed"]),
                            Active = Convert.ToInt32(dr["Active"])
                        });
                    }
                }
            }

            return Json(data);
        }

        [HttpGet]
        public JsonResult GetBranchwiseData(string fromDate, string toDate, string dvrIp)
        {
            var data = new List<object>();

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand("GetLocationwiseCount_Tickets", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    cmd.Parameters.AddWithValue("@StartDateTime", fromDate);
                    cmd.Parameters.AddWithValue("@EndDateTime", toDate);
                    cmd.Parameters.AddWithValue("@DVRIP", dvrIp ?? "");

                    con.Open();

                    SqlDataReader rdr = cmd.ExecuteReader();

                    while (rdr.Read())
                    {
                        data.Add(new
                        {
                            siteName = rdr["Location"].ToString(),
                            alertType = rdr["Alert_Type"].ToString(),
                            ticketDateTime = rdr["STARTDATETIME"].ToString(),
                            closureDateTime = rdr["STATUS_DATETIME"].ToString(),
                            timeDiff = rdr["Time_Diff"].ToString(),
                            remark = rdr["REMARK"].ToString()
                        });
                    }
                }
            }

            return Json(data);
        }

        [HttpGet]
        public JsonResult GetBranchOpenCloseData(string clientCode)
        {
            string conStr = _configuration.GetConnectionString("CAMSConnection");
            string datePart = DateTime.Today.ToString("yyyy-MM-dd");

            string startDate = datePart + " 00:00:00";
            string endDate = datePart + " 23:59:59";

            List<object> data = new List<object>();

            using (SqlConnection con = new SqlConnection(conStr))
            using (SqlCommand cmd = new SqlCommand("Get_OpenClose_Time_ForDashboard", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@StartDate", startDate);
                cmd.Parameters.AddWithValue("@EndDate", endDate);
                cmd.Parameters.AddWithValue("@Client_site", clientCode);

                con.Open();

                using (SqlDataReader dr = cmd.ExecuteReader())
                {
                    while (dr.Read())
                    {
                        data.Add(new
                        {
                            Location = dr["LOCATION"].ToString(),
                            BranchOpen = dr["BranchOpen"].ToString(),
                            BranchClose = dr["BranchClose"].ToString()
                        });
                    }
                }
            }

            return Json(data);
        }

        [HttpGet]
        public JsonResult GetTicketSummaryData(string clientCode)
        {
            string conStr = _configuration.GetConnectionString("CAMSConnection");

            using (SqlConnection con = new SqlConnection(conStr))
            using (SqlCommand cmd = new SqlCommand("DashBoard_Ticket_Summary_Count", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@Client_site", clientCode);

                con.Open();

                var result = cmd.ExecuteScalar()?.ToString();

                var data = result.Split('|');

                return Json(new
                {
                    activecount = data[0],
                    closecount = data[1]
                });
            }
        }

        [HttpGet]
        public JsonResult GetDVRMoreInfoData(string Status, string ClientName)
        {
            var data = new List<object>();

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("HealthConnection")))
            {
                using (SqlCommand cmd = new SqlCommand("GetDetails_PanelStatusN_MultiDVR", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    cmd.Parameters.AddWithValue("@Status", Status);
                    cmd.Parameters.AddWithValue("@Client_site", ClientName);

                    con.Open();

                    SqlDataReader rdr = cmd.ExecuteReader();

                    while (rdr.Read())
                    {
                        data.Add(new
                        {
                            siteName = rdr["SiteName"].ToString(),
                            ATM1ID = rdr["ATM1ID"].ToString(),
                            Panel_ID = rdr["Panel_ID"].ToString(),
                            Last_Login_Sucess = rdr["Last_Login_Sucess"].ToString(),
                            LastUpdate = rdr["LastUpdate"].ToString()
                        });
                    }
                }
            }

            return Json(data);
        }

        [HttpGet]
        public JsonResult GetCriticalAlarmsMoreInfoData(string fromDate, string toDate, string clientName)
        {
            var data = new List<object>();

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand("LoadTicketView", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    cmd.Parameters.AddWithValue("@StartDate", fromDate);
                    cmd.Parameters.AddWithValue("@EndDate", toDate);
                    cmd.Parameters.AddWithValue("@Alarm_Critic", 0);
                    cmd.Parameters.AddWithValue("@Client_site", clientName);

                    con.Open();

                    SqlDataReader rdr = cmd.ExecuteReader();

                    while (rdr.Read())
                    {
                        data.Add(new
                        {
                            ID = rdr["ID"].ToString(),
                            LOCATION = rdr["LOCATION"].ToString(),
                            ALERT_TYPE = rdr["ALERT_TYPE"].ToString(),
                            STARTDATETIME = rdr["STARTDATETIME"].ToString(),
                            STATUS_DATETIME = rdr["STATUS_DATETIME"].ToString(),
                            DVR_IP = rdr["DVR_IP"].ToString(),
                            REMARK = rdr["REMARK"].ToString(),
                            TICKET_ID = rdr["TICKET_ID"].ToString()
                        });
                    }
                }
            }

            return Json(data);
        }

        [HttpGet]
        public JsonResult GetDvrImages(string ticketId)
        {
            var images = new List<string>();

            try
            {
                string day = ticketId.Substring(0, 2);
                string month = ticketId.Substring(2, 2);
                string year = "20" + ticketId.Substring(4, 2);

                string tableName = $"DVRImages-{year}{month}{day}";

                string query = $@"SELECT DvrImage FROM [{tableName}] WHERE TicketId = @ticketId order by Srno";

                using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("DVRDATAConnection")))
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@ticketId", ticketId);
                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            if (rdr["DvrImage"] != DBNull.Value)
                            {
                                byte[] imgBytes = (byte[])rdr["DvrImage"];

                                string base64 = Convert.ToBase64String(imgBytes);

                                images.Add("data:image/jpeg;base64," + base64);
                            }
                        }
                    }
                }

                return Json(images);
            }
            catch (Exception ex)
            {
                return Json(new List<string>());
            }
        }

        [HttpGet]
        public IActionResult GetCameraFeedStatus(string ticketId)
        {
            try
            {
                using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
                {
                    string query = @"SELECT ALARM_STATUS, REMARK FROM ALARM_DETAIL WHERE TICKET_ID = @TicketId";

                    using (SqlCommand cmd = new SqlCommand(query, con))
                    {
                        cmd.Parameters.AddWithValue("@TicketId", ticketId);

                        con.Open();

                        using (SqlDataReader reader = cmd.ExecuteReader())
                        {
                            if (reader.Read())
                            {
                                return Ok(new
                                {
                                    alarmStatus = reader["ALARM_STATUS"]?.ToString(),
                                    remark = reader["REMARK"]?.ToString()
                                });
                            }
                        }
                    }
                }

                return NotFound("Ticket not found.");
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }

        [HttpPost]
        public IActionResult UpdateCameraFeedStatus(string ticketId, string alarmStatus, string remark)
        {
            try
            {
                if (remark == "" || remark == null)
                {
                    return Ok(new
                    {
                        success = false,
                        message = "Comment Can Not be Blank"
                    });
                }
                    

                using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
                {
                    string query = @"UPDATE ALARM_DETAIL SET ALARM_STATUS = @AlarmStatus, REMARK = @Remark WHERE TICKET_ID = @TicketId";

                    using (SqlCommand cmd = new SqlCommand(query, con))
                    {
                        cmd.Parameters.AddWithValue("@AlarmStatus", alarmStatus);
                        cmd.Parameters.AddWithValue("@Remark", remark);
                        cmd.Parameters.AddWithValue("@TicketId", ticketId);

                        con.Open();

                        int rows = cmd.ExecuteNonQuery();

                        if (rows > 0)
                        {
                            return Ok(new
                            {
                                success = true,
                                message = "Updated Successfully"
                            });
                        }

                        return Ok(new
                        {
                            success = false,
                            message = "Ticket not found"
                        });
                    }
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }

        [HttpGet]
        public JsonResult GetBranchOpenCloseMoreInfoData(string ClientName)
        {
            var data = new List<object>();

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand("LoadBranchOpenCloseDetails_Dashboard", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    cmd.Parameters.AddWithValue("@Client_site", ClientName);

                    con.Open();

                    SqlDataReader rdr = cmd.ExecuteReader();

                    while (rdr.Read())
                    {
                        data.Add(new
                        {
                            Location = rdr["Location"].ToString(),
                            OpenTime = rdr["Std_Time"].ToString(),
                            CloseTime = rdr["Date_Time"].ToString(),
                            Remark = rdr["Remark"].ToString()
                        });
                    }
                }
            }

            return Json(data);
        }


    }
}