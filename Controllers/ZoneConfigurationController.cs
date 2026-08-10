using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
    public class ZoneConfigurationController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;

        public ZoneConfigurationController(ClientService clientService, IConfiguration configuration)
        {
            _clientService = clientService;
            _configuration = configuration;
        }

        // List Page Routing
        public IActionResult ZoneConfiguration()
        {
            return View("~/Views/Configuration/ZoneConfiguration.cshtml");
        }

        // Code Page Routing
        public IActionResult ZoneConfigurationAddEdit()
        {
            ViewBag.ClientList = _clientService.GetClients();
            return View("~/Views/Configuration/ZoneConfigurationAddEdit.cshtml");
        }

        // Load all Panel Model Data
        [HttpGet]
        public JsonResult GetListPanelModelZoneConfiguration()
        {
            var data = new List<object>();

            string query = @"select * from MST_Panel where Client is null and IsNull(Is_Active,0)=1";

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
                                PANELCODE = rdr["Panel_Code"].ToString(),
                                PANELMODEL = rdr["Panel_Model"].ToString()
                            });
                        }
                    }
                }
            }

            return Json(data);
        }

        //show Data

        [HttpGet]
        public JsonResult GetShowZoneConfiguration(string clientCode, string panelModel, int panelType)
        {
            var data = new List<object>();

            string query = @"SELECT *, (CASE WHEN Alarm_Type = 'V' THEN 'Video Required' ELSE 'Notification' END) AS strAlarmType, (CASE WHEN Is_Critical = 1 THEN 'Yes' ELSE 'No' END) AS strIsCritical, (CASE WHEN Is_Motion = 1 THEN 'Yes' ELSE 'No' END) AS strIsMotion, (CASE WHEN Send_Mail = 1 THEN 'Yes' ELSE 'No' END) AS strSendMail FROM AlarmMasterDetail WHERE Client_Site = @ClientSite AND PanelModel = @PanelModel AND PanelType = @PanelType";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@ClientSite", clientCode);
                    cmd.Parameters.AddWithValue("@PanelModel", panelModel);
                    cmd.Parameters.AddWithValue("@PanelType", panelType);

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                SRNO = rdr["SrNo"].ToString(),
                                REFSRNOHEADER = rdr["RefSrNoHeader"].ToString(),
                                CLIENTSITE = rdr["Client_Site"].ToString(),
                                PANELMODEL = rdr["PanelModel"].ToString(),
                                PANELTYPE = rdr["PanelType"].ToString(),
                                ALARMCODE = rdr["Alarm_Code"].ToString(),
                                ALARMNAME = rdr["Alarm_Name"].ToString(),
                                ALARMDESC = rdr["Alarm_Desc"].ToString(),
                                CAMERANUMBER = rdr["Camera_Number"].ToString(),
                                ALARMTYPE = rdr["Alarm_Type"].ToString(),
                                ISCRITICAL = rdr["Is_Critical"].ToString(),
                                ISMOTION = rdr["Is_Motion"].ToString(),
                                SENDMAIL = rdr["Send_Mail"].ToString(),
                                ZONEALARM = rdr["ZoneAlarm"].ToString(),
                                ISAD = rdr["Is_AD"].ToString(),
                                ISTCP = rdr["Is_TCP"].ToString(),
                                STRALARMTYPE = rdr["strAlarmType"].ToString(),
                                STRISCRITICAL = rdr["strIsCritical"].ToString(),
                                STRISMOTION = rdr["strIsMotion"].ToString(),
                                STRSENDMAIL = rdr["strSendMail"].ToString()
                            });
                        }
                    }
                }
            }

            return Json(data);
        }

        // Load all Panel Type Data
        [HttpGet]
        public JsonResult GetListPanelTypeZoneConfiguration()
        {
            var data = new List<object>();

            string query = @"select * from MST_PanelType";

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
                                CODE = rdr["Code"].ToString(),
                                NAME = rdr["Name"].ToString()
                            });
                        }
                    }
                }
            }

            return Json(data);
        }


        // Load all ZoneConfiguration Data
        [HttpGet]
        public JsonResult GetListZoneConfiguration()
        {
            var data = new List<object>();

            string query = @"Select  *,(convert(nvarchar(10),EntryDate,103) + ' ' + convert(nvarchar(10),EntryDate,108)) as EntryDate1  from AlarmMasterHeader  left outer join MST_Panel ON MST_Panel.Panel_Code = AlarmMasterHeader.PanelModel  left outer join MST_PanelType ON MST_PanelType.Code = AlarmMasterHeader.PanelType";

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
                                SRNOHEADER = rdr["SrNoHeader"].ToString(),
                                ENTRYDATE = rdr["EntryDate"].ToString(),
                                CLIENTSITE = rdr["Client_Site"].ToString(),
                                PANELMODEL = rdr["PanelModel"].ToString(),
                                PANELTYPE = rdr["PanelType"].ToString(),
                                PANELCODE = rdr["Panel_Code"].ToString(),
                                PANEL_MODEL = rdr["Panel_Model"].ToString(),
                                PANELMAKE = rdr["Panel_Make"].ToString(),
                                CLIENT = rdr["Client"].ToString(),
                                ISACTIVE = rdr["Is_Active"].ToString(),
                                CODE = rdr["Code"].ToString(),
                                NAME = rdr["Name"].ToString(),
                                ENTRYDATE1 = rdr["EntryDate1"].ToString()
                            });
                        }
                    }
                }
            }

            return Json(data);
        }
    }
}
