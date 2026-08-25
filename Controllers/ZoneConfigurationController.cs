using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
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

        [HttpPost]
        public IActionResult AddEditZoneConfiguration(string client, string panelModel, string panelType, string AlarmCode, string AlarmName, string Description, string CameraNo, string alarmType, string isCritical, string isMotion, string notifyEmail, int editUserCode, int srno)
        {
            try
            {
                int Header = 0;
                
                string query = editUserCode == 0? @"select Alarm_Code from AlarmMasterDetail where Alarm_Code=@AlarmCode and Client_Site = @client and PanelModel =  @panelModel and PanelType =@panelType" : @"select Alarm_Code from AlarmMasterDetail where SrNo<> @srno and Alarm_Code = @AlarmCode and Client_Site = @client and PanelModel = @panelModel and PanelType = @panelType";
                string query1 = @"select  Client_Site from AlarmMasterHeader where  Client_Site =@client and PanelModel =  @panelModel  and PanelType =@panelType";

                using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
                {
                    con.Open();

                    using (SqlCommand cmd = new SqlCommand(query, con))
                    {
                        cmd.Parameters.AddWithValue("@AlarmCode", AlarmCode);
                        cmd.Parameters.AddWithValue("@client", client);
                        cmd.Parameters.AddWithValue("@panelModel", panelModel);
                        cmd.Parameters.AddWithValue("@panelType", panelType);
                        cmd.Parameters.AddWithValue("@srno", srno);


                        SqlDataReader rdr = cmd.ExecuteReader();

                        if (rdr.HasRows)
                        {
                            rdr.Close();

                            return Ok(new
                            {
                                success = false,
                                message = "Alarm Code already exists."
                            });
                        }

                        rdr.Close();
                    }
                    if (editUserCode == null || editUserCode == 0)
                    {
                        using (SqlCommand cmd = new SqlCommand(query1, con))
                        {
                            cmd.Parameters.AddWithValue("@client", client);
                            cmd.Parameters.AddWithValue("@panelModel", panelModel);
                            cmd.Parameters.AddWithValue("@panelType", panelType);

                            SqlDataReader rdr = cmd.ExecuteReader();

                            if (rdr.HasRows)
                            {
                                rdr.Close();
                                Header = 1;                         
                            }

                            rdr.Close();
                        }
                        // Insert or Update
                        string operation = Header == 0
                            ? @"INSERT INTO AlarmMasterHeader ( EntryDate,Client_Site,PanelModel,PanelType) output INSERTED.SrNoHeader VALUES (getDate(),@client,@PanelModel,@panelModel,@panelType) "
                            : @"Select SrNoHeader From AlarmMasterHeader Where Client_Site=@client and PanelModel=@panelModel and PanelType=@panelType";

                        using (SqlCommand cmd = new SqlCommand(operation, con))
                        {
                            cmd.Parameters.AddWithValue("@client", client);
                            cmd.Parameters.AddWithValue("@panelModel", panelModel);
                            cmd.Parameters.AddWithValue("@panelType", panelType);


                            string operation1 = @"INSERT INTO AlarmMasterDetail(RefSrNoHeader, Client_Site, PanelModel, PanelType, Alarm_Code, Alarm_Name, Alarm_Desc, Camera_Number, Alarm_Type, Is_Critical, Is_Motion, Send_Mail)
                         VALUES (@SrNo,@client,@panelModel,@panelType,@AlarmCode,@AlarmName,@Description,@CameraNo,@alarmType,@isCritical,@isMotion,@notifyEmail)";

                            using (SqlCommand cmd1 = new SqlCommand(operation1, con))
                            {
                                cmd1.Parameters.AddWithValue("@client", client);
                                cmd1.Parameters.AddWithValue("@panelModel", panelModel);
                                cmd1.Parameters.AddWithValue("@panelType", panelType);
                                cmd1.Parameters.AddWithValue("@AlarmCode", AlarmCode);
                                cmd1.Parameters.AddWithValue("@AlarmName", AlarmName);
                                cmd1.Parameters.AddWithValue("@Description", Description);
                                cmd1.Parameters.AddWithValue("@CameraNo", CameraNo);
                                cmd1.Parameters.AddWithValue("@alarmType", alarmType);
                                cmd1.Parameters.AddWithValue("@isCritical", isCritical);
                                cmd1.Parameters.AddWithValue("@isMotion", isMotion);
                                cmd1.Parameters.AddWithValue("@notifyEmail", notifyEmail);
                                cmd1.Parameters.AddWithValue("@SrNo", editUserCode);
                               

                                int rowsAffected = cmd1.ExecuteNonQuery();

                                if (rowsAffected > 0)
                                {
                                    return Ok(new
                                    {
                                        success = true,
                                        message = Header == 1
                                            ? "Data saved successfully."
                                            : "Data updated successfully."
                                    });
                                }
                                else
                                {
                                    return Ok(new
                                    {
                                        success = false,
                                        message = "No record was affected."
                                    });
                                }
                            }
                        }
                    }
                    else
                    {
                        string operation = @"
                UPDATE AlarmMasterDetail
                SET Alarm_Code = @AlarmCode,
                    Alarm_Name = @AlarmName,
                    Alarm_Desc = @Description,
                    Camera_Number = @CameraNo,
                    Alarm_Type = @alarmType,
                    Is_Critical = @isCritical,
                    Is_Motion = @isMotion,
                    Send_Mail = @notifyEmail
                WHERE SrNo = @srno";

                        using (SqlCommand cmd = new SqlCommand(operation, con))
                        {
                            cmd.Parameters.AddWithValue("@AlarmCode", AlarmCode);
                            cmd.Parameters.AddWithValue("@AlarmName", AlarmName);
                            cmd.Parameters.AddWithValue("@Description", Description);
                            cmd.Parameters.AddWithValue("@CameraNo", CameraNo);
                            cmd.Parameters.AddWithValue("@alarmType", alarmType);
                            cmd.Parameters.AddWithValue("@isCritical", isCritical);
                            cmd.Parameters.AddWithValue("@isMotion", isMotion);
                            cmd.Parameters.AddWithValue("@notifyEmail", notifyEmail);
                            cmd.Parameters.AddWithValue("@srno", srno);

                            int rowsAffected = cmd.ExecuteNonQuery();

                            if (rowsAffected > 0)
                            {
                                return Ok(new
                                {
                                    success = true,
                                    message = "Alarm updated successfully."
                                });
                            }

                            return NotFound(new
                            {
                                success = false,
                                message = "Alarm record not found."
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
