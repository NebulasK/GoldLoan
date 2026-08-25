using ICMS.Models;
using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using System.Data;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
    public class PanelConfigurationController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;

        public PanelConfigurationController(ClientService clientService, IConfiguration configuration)
        {
            _clientService = clientService;
            _configuration = configuration;
        }

        // List Page Routing
        public IActionResult PanelConfiguration()
        {
            return View("~/Views/Configuration/PanelConfiguration.cshtml");
        }

        // Code Page Routing
        public IActionResult PanelConfigurationAddEdit()
        {
            ViewBag.ClientList = _clientService.GetClients();
            return View("~/Views/Configuration/PanelConfigurationAddEdit.cshtml");
        }

        // Load all Panel Model Data
        [HttpGet]
        public JsonResult GetListPanelModelPanelConfiguration()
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


        // Load allBranch Code Data
        [HttpGet]
        public JsonResult LoadBranchComboAsClient(string clientCode)
        {
            var data = new List<object>();

            string query = @"select SrNo, SiteName,DVR_IP,DVR_Port,Panel_ID,Panel_IP,[ATM 1 ID] as Branch_Code,NoofCamera,ActiveCameras,IsNull([Contact Number],'') as ContactNumber  from Panels where (Branch_Code != null or Branch_Code !='' ) and UnderMaintainance not in('Dismantle') and CLIENT_SITE=@clientCode order by SiteName";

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
                                BRANCHCODE = rdr["Branch_Code"].ToString()
                            });
                        }
                    }
                }
            }

            return Json(data);
        }

        // Load all Panel ID Data
        [HttpGet]
        public JsonResult LoadPanelIDComboAsClient(string clientCode)
        {
            var data = new List<object>();

            string query = @"select SrNo, SiteName,DVR_IP,Panel_ID,Panel_IP ,Branch_Code,ActiveCameras as  NoofCamera from Panels where   CLIENT_SITE=@clientCode order by SiteName";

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
                                PANELID = rdr["Panel_ID"].ToString()
                            });
                        }
                    }
                }
            }

            return Json(data);
        }


        // Load Site Data
        [HttpGet]
        public async Task<IActionResult> GetPanelIDByBranchCode(string branchCode)
        {


            var data = new List<object>();

            string query = @"
        SELECT Branch_Code, Panel_ID, SiteName
        FROM Panels
        WHERE Branch_Code = @branchCode";

            try
            {
                using (SqlConnection con = new SqlConnection(
                    _configuration.GetConnectionString("CAMSConnection")))
                {
                    using (SqlCommand cmd = new SqlCommand(query, con))
                    {
                        cmd.Parameters.AddWithValue("@branchCode", branchCode) ;


                        await con.OpenAsync();

                        using (SqlDataReader rdr = await cmd.ExecuteReaderAsync())
                        {
                            while (await rdr.ReadAsync())
                            {
                                data.Add(new
                                {
                                    BranchCode = rdr["Branch_Code"]?.ToString(),
                                    PanelID = rdr["Panel_ID"]?.ToString(),
                                    SiteName = rdr["SiteName"]?.ToString()
                                });
                            }
                        }
                    }
                }

                return Ok(data);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "An error occurred while retrieving panel details.",
                    error = ex.Message
                });
            }
        }

        //show Data

        [HttpGet]
        public JsonResult GetShowPanelConfiguration(string clientCode, string panelModel, string panelType, string PanelID)
        {
            var data = new List<object>();

            string query = @"select *,(case when alarm_Type='V' then 'Video Required' else 'Notification' end) as strAlarmType,(case when Is_Critical=1 then 'Yes' else 'No' end) as strIsCritical  ,(case when Is_Motion=1 then 'Yes' else 'No' end) as strIsMotion,(case when Send_Mail=1 then 'Yes' else 'No' end) as strSendMail  from AlarmMasterDetailPanel where Client_Site  =@ClientSite   and  PanelModel = @PanelModel and  PanelType =  @PanelType   and  PanelID =  @PanelID";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@ClientSite", clientCode);
                    cmd.Parameters.AddWithValue("@PanelModel", panelModel);
                    cmd.Parameters.AddWithValue("@PanelType", panelType);
                    cmd.Parameters.AddWithValue("@PanelID", PanelID);

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                SRNO = rdr["SrNo"].ToString(),
                                ALARMCODE = rdr["Alarm_Code"].ToString(),
                                ALARMNAME = rdr["Alarm_Name"].ToString(),
                                ALARMDESC = rdr["Alarm_Desc"].ToString(),
                                CAMERANO = rdr["Camera_Number"].ToString(),
                                ALARMTYPE = rdr["strAlarmType"].ToString(),
                                ISCRITICAL = rdr["strIsCritical"].ToString(),
                                ISMOTION = rdr["strIsMotion"].ToString(),
                                SENDMAIL = rdr["strSendMail"].ToString()
                            });
                        }
                    }
                }
            }

            return Json(data);
        }

        // Load all Panel Type Data
        [HttpGet]
        public JsonResult GetListPanelTypePanelConfiguration()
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


        // Load all PanelConfiguration Data
        [HttpGet]
        public JsonResult GetListPanelConfiguration()
        {
            var data = new List<object>();

            string query = @"Select  *,(convert(nvarchar(10),EntryDate,103) + ' ' + convert(nvarchar(10),EntryDate,108)) as EntryDate1   from AlarmMasterHeaderPanel left outer join MST_Panel ON MST_Panel.Panel_Code = AlarmMasterHeaderPanel.PanelModel  left outer join MST_PanelType ON MST_PanelType.Code = AlarmMasterHeaderPanel.PanelType left outer join Panels ON Panels.Panel_ID = AlarmMasterHeaderPanel.PanelID ";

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
                                ENTRYDATE1 = rdr["EntryDate1"].ToString(),
                                SITENAME = rdr["SiteName"].ToString(),
                                BRANCHCODE = rdr["Branch_Code"].ToString(),
                                PANELID = rdr["PanelID"].ToString()


                            });
                        }
                    }
                }
            }

            return Json(data);
        }

        // Save and Update PanelConfiguration
        [HttpPost]
        public IActionResult AddEditPanelConfiguration(string client, string panelModel, string panelType, string AlarmCode, string AlarmName, string Description, string CameraNo, string alarmType, string isCritical, string isMotion, string notifyEmail, int editUserCode, int PanelID)
        {
            try
            {
                string query = @"select  Alarm_Code from AlarmMasterDetailPanel where SrNo <> @RecordNo and Alarm_Code= @AlarmCode and Client_Site =@client and PanelModel =  @panelModel and PanelType =@panelType  and PanelID =   @PanelID ";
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

                    using (SqlCommand cmd = new SqlCommand(query1, con))
                    {
                        cmd.Parameters.AddWithValue("@client", client);
                        cmd.Parameters.AddWithValue("@panelModel", panelModel);
                        cmd.Parameters.AddWithValue("@panelType", panelType);

                        SqlDataReader rdr = cmd.ExecuteReader();

                        if (rdr.HasRows)
                        {
                            rdr.Close();

                            return Ok(new
                            {
                                success = false,
                                message = "data already exists."
                            });
                        }

                        rdr.Close();
                    }

                    // Insert or Update
                    string operation = editUserCode == 0
                        ? @"INSERT INTO AlarmMasterHeaderPanel ( EntryDate,Client_Site,PanelModel,PanelType,PanelID) " +
                    " output INSERTED.SrNoHeader VALUES (getDate(),@client,@PanelModel,@panelModel,@panelType) "
                        : @"Select SrNoHeader From AlarmMasterHeaderPanel Where Client_Site=@client and PanelModel=@panelModel and PanelType=@panelType  and PanelID=@panelType";

                    using (SqlCommand cmd = new SqlCommand(operation, con))
                    {
                        cmd.Parameters.AddWithValue("@client", client);
                        cmd.Parameters.AddWithValue("@panelModel", panelModel);
                        cmd.Parameters.AddWithValue("@panelType", panelType);


                        if (editUserCode != 0)
                        {
                            cmd.Parameters.AddWithValue("@SrNo", editUserCode);
                        }

                        string operation1 = @"INSERT INTO AlarmMasterDetailPanel(RefSrNoHeader, Client_Site, PanelModel, PanelType, Alarm_Code, Alarm_Name, Alarm_Desc, Camera_Number, Alarm_Type, PanelID, Is_Critical, Is_Motion, Send_Mail) "" +
                        "" VALUES (@SrNo,@client,@panelModel,@panelType,@AlarmCode,@AlarmName,@Description,@CameraNo,@alarmType,@panelType,@isCritical,@isMotion,@notifyEmail) """;

                        using (SqlCommand cmd1 = new SqlCommand(operation1, con))
                        {
                            cmd1.Parameters.AddWithValue("@client", client);
                            cmd1.Parameters.AddWithValue("@panelModel", panelModel);
                            cmd1.Parameters.AddWithValue("@panelType", panelType);


                            if (editUserCode != 0)
                            {
                                cmd1.Parameters.AddWithValue("@SrNo", editUserCode);
                            }

                            int rowsAffected = cmd1.ExecuteNonQuery();

                            if (rowsAffected > 0)
                            {
                                return Ok(new
                                {
                                    success = true,
                                    message = editUserCode == 0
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
