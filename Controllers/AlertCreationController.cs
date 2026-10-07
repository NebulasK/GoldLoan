using DocumentFormat.OpenXml.Spreadsheet;
using ICMS.Comman;
using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
    public class AlertCreationController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;

        public AlertCreationController(ClientService clientService, IConfiguration configuration)
        {
            _clientService = clientService;
            _configuration = configuration;
        }

        // List Page Routing
        public IActionResult AlertCreation()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/Configuration/AlertCreation.cshtml");
        }

        // Load all Site Data
        [HttpGet]
        public JsonResult GetListSiteName(string clientCode)
        {
            var data = new List<object>();

            string query = @"SELECT * FROM PanelDVRDetails WHERE PanelSrNo IN (SELECT SrNo FROM Panels WHERE Client_Site = @clientCode AND UnderMaintainance NOT IN ('Dismantle')) ORDER BY DVR_Name";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@clientCode", clientCode);

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                DVRNAME = rdr["DVR_Name"].ToString()
                            });
                        }
                    }
                }
            }

            return Json(data);
        }

        // Load all Alarm Data
        [HttpGet]
        public JsonResult GetListAlarm(string clientCode)
        {
            var data = new List<object>();


            string query = @"select distinct(Alarm_Name) from AlarmMasterDetail  where Client_site = @clientCode";


            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@clientCode", clientCode);

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                ALARMNAME = rdr["Alarm_Name"].ToString()
                            });
                        }
                    }
                }
            }

            return Json(data);
        }

        // Save and Update
        [HttpPost]
        public IActionResult InsertAlertCreation(string Client_site, string LOCATION, string ALARM_STATUS, string ALERT_TYPE, string STARTDATETIME, string TICKET_ID)
        {
            try
            {
                string query = @"INSERT INTO ALARM_DETAIL ([Client_site],[LOCATION],[ALARM_STATUS],[ALERT_TYPE],[STARTDATETIME],[LASTUPDATETIME],[AlarmRec_DateTime],[TICKET_ID],[ALARM_TYPE],[DVR_IP],[DVR_PORT],[DVR_USER],[DVR_PASSWORD],[DVR_TYPE],[Address],[Panel_ID],[ATM_ID],[CITY],[UnderMaintainance],[Zone],[STATE],[Branch_Code],[CLIENT_ID]) SELECT @Client_site, @LOCATION, @ALARM_STATUS, @ALERT_TYPE,@STARTDATETIME, @STARTDATETIME, @STARTDATETIME,@TICKET_ID, 'V',d.DVR_IP, d.DVR_PORT, d.UserName, d.Password,d.DVR_Model,p.Address, p.Panel_ID,p.[ATM 1 ID],p.city,p.UnderMaintainance,p.Zone,p.STATE,p.Branch_Code,p.CLIENT_ID FROM Panels p INNER JOIN PanelDVRDetails d ON d.PanelSrNo = p.SrNo WHERE p.LOCATION = @LOCATION";

                using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
                {
                    con.Open();

                    using (SqlCommand cmd = new SqlCommand(query, con))
                    {
                        cmd.Parameters.AddWithValue("@Client_site", Client_site);
                        cmd.Parameters.AddWithValue("@LOCATION", LOCATION);
                        cmd.Parameters.AddWithValue("@ALARM_STATUS", ALARM_STATUS);
                        cmd.Parameters.AddWithValue("@ALERT_TYPE", ALERT_TYPE);
                        cmd.Parameters.AddWithValue("@STARTDATETIME", STARTDATETIME);
                        cmd.Parameters.AddWithValue("@TICKET_ID", TICKET_ID);

                        int rowsAffected = cmd.ExecuteNonQuery();

                        if (rowsAffected > 0)
                        {
                            return Ok(new
                            {
                                success = true,
                                message = "Alert Generate Success."
                            });
                        }
                        else
                        {
                            return NotFound(new
                            {
                                success = false,
                                message = "Record not found."
                            });
                        }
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
    }
}