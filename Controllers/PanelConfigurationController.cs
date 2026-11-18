using DocumentFormat.OpenXml.Wordprocessing;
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
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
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
            string query = @"SELECT Branch_Code, Panel_ID, SiteName FROM Panels WHERE Branch_Code = @branchCode";

            try
            {
                using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
                {
                    using (SqlCommand cmd = new SqlCommand(query, con))
                    {
                        cmd.Parameters.AddWithValue("@branchCode", branchCode);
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
            string query = @"select *,(case when alarm_Type='V' then 'Video Required' else 'Notification' end) as strAlarmType,(case when Is_Critical=1 then 'Yes' else 'No' end) as strIsCritical  ,(case when Is_Motion=1 then 'Yes' else 'No' end) as strIsMotion,(case when Send_Mail=1 then 'Yes' else 'No' end) as strSendMail  from AlarmMasterDetailPanel where Client_Site  =@clientCode  and  PanelModel = @panelModel and  PanelType =  @panelType   and  PanelID = @PanelID";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@clientCode", clientCode);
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

        [HttpPost]
        public IActionResult CheckAlarmCodeIsUniquePanel(string ClientSite, string PanelModelText, string PanelType, string Alarm_Code, string PanelID)
        {
            try
            {
                string connectionString = _configuration.GetConnectionString("CAMSConnection");
                string query = @"select  Alarm_Code from AlarmMasterDetailPanel where Alarm_Code=@Alarm_Code and Client_Site =@ClientSite and PanelModel =@PanelModelText and PanelType =@PanelType  and PanelID = @PanelID";
                using (SqlConnection con = new SqlConnection(connectionString))
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@Alarm_code", Alarm_Code ?? "");
                    cmd.Parameters.AddWithValue("@ClientSite", ClientSite ?? "");
                    cmd.Parameters.AddWithValue("@PanelModelText", PanelModelText ?? "");
                    cmd.Parameters.AddWithValue("@PanelType", PanelType ?? "");
                    cmd.Parameters.AddWithValue("@PanelID", PanelID ?? "");

                    if (con.State != ConnectionState.Open)
                    {
                        con.Open();
                    }

                    int count = Convert.ToInt32(cmd.ExecuteScalar());
                    if (count > 0)
                    {
                        return Ok(new
                        {
                            success = false,
                            isUnique = false,
                            message = "Alarm Code already exists."
                        });
                    }
                    return Ok(new
                    {
                        success = true,
                        isUnique = true,
                        message = "Alarm Code is unique."
                    });
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    isUnique = false,
                    message = ex.Message
                });
            }
        }

        [HttpPost]
        public IActionResult CheckAlarmCodeIsUniqueEditPanel(int RecordNo, string ClientSite, string PanelModelText, string PanelType, string Alarm_Code, string PanelID)
        {
            try
            {
                string connectionString = _configuration.GetConnectionString("CAMSConnection");
                string query = @"select  Alarm_Code from AlarmMasterDetailPanel where SrNo <> @RecordNo and Alarm_Code=@Alarm_Code and Client_Site =@ClientSite and PanelModel = @PanelModelText and PanelType =@PanelType  and PanelID = @PanelID";

                using (SqlConnection conn = new SqlConnection(connectionString))
                using (SqlCommand cmd = new SqlCommand(query, conn))
                {
                    cmd.Parameters.AddWithValue("@RecordNo", RecordNo);
                    cmd.Parameters.AddWithValue("@Alarm_Code", Alarm_Code ?? "");
                    cmd.Parameters.AddWithValue("@ClientSite", ClientSite ?? "");
                    cmd.Parameters.AddWithValue("@PanelModelText", PanelModelText ?? "");
                    cmd.Parameters.AddWithValue("@PanelType", PanelType ?? "");
                    cmd.Parameters.AddWithValue("@PanelID", PanelID ?? "");
                    conn.Open();

                    int count = Convert.ToInt32(cmd.ExecuteScalar());
                    if (count > 0)
                    {
                        return Ok(new
                        {
                            success = true,
                            isUnique = false,
                            value = "1",
                            message = "Alarm Code already exists."
                        });
                    }
                    return Ok(new
                    {
                        success = true,
                        isUnique = true,
                        value = "0",
                        message = "Alarm Code is unique."
                    });
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    isUnique = false,
                    value = "",
                    message = "Error while checking Alarm Code.",
                    error = ex.Message
                });
            }
        }

        [HttpPost]
        public IActionResult CheckHeaderUniquePanel(string ClientSite, string PanelModel, string PanelType, string PanelID)
        {
            try
            {
                string connectionString = _configuration.GetConnectionString("CAMSConnection");

                string query = @"SELECT CASE WHEN EXISTS (SELECT 1 FROM AlarmMasterHeaderPanel WHERE Client_Site = @ClientSite AND PanelModel = @PanelModel AND PanelType = @PanelType AND PanelID = @PanelID) THEN 1 ELSE 0 END;";

                using (SqlConnection conn = new SqlConnection(connectionString))
                using (SqlCommand cmd = new SqlCommand(query, conn))
                {
                    cmd.Parameters.AddWithValue("@ClientSite", ClientSite ?? "");
                    cmd.Parameters.AddWithValue("@PanelModel", PanelModel ?? "");
                    cmd.Parameters.AddWithValue("@PanelType", PanelType ?? "");
                    cmd.Parameters.AddWithValue("@PanelID", PanelID ?? "");

                    conn.Open();

                    int exists = Convert.ToInt32(cmd.ExecuteScalar());

                    if (exists == 1)
                    {
                        return Ok(new
                        {
                            success = true,
                            isUnique = false,
                            value = "1",
                            message = "Header already exists."
                        });
                    }

                    return Ok(new
                    {
                        success = true,
                        isUnique = true,
                        value = "0",
                        message = "Header is unique."
                    });
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    isUnique = false,
                    value = "",
                    message = "Error while checking header.",
                    error = ex.Message
                });
            }
        }

        [HttpPost]
        public IActionResult InsertAlarmMasterHeaderDetailPanel(int Header, int RefSrNoHeader, string ClientSite, string PanelModel, int PanelType, string Alarm_Code, string Alarm_Name, string Alarm_Desc, string Camera_Number, string Alarm_Type, string PanelModelText, string PanelID, string IsCritical, string IsMotion, string SendMail)
        {
            try
            {
                string connectionString = _configuration.GetConnectionString("CAMSConnection");
                int modified = 0;
                using (SqlConnection con = new SqlConnection(connectionString))
                {
                    con.Open();

                    // ==================================================
                    // INSERT / GET HEADER
                    // ==================================================
                    if (Header == 0)
                    {
                        string insertHeaderQuery = @"INSERT INTO AlarmMasterHeaderPanel (EntryDate, Client_Site, PanelModel, PanelType, PanelID) OUTPUT INSERTED.SrNoHeader VALUES (GETDATE(), @ClientSite, @PanelModel, @PanelType, @PanelID )";
                   
                        using (SqlCommand cmd = new SqlCommand(insertHeaderQuery, con))
                        {
                            cmd.Parameters.AddWithValue("@ClientSite", ClientSite ?? "");
                            cmd.Parameters.AddWithValue("@PanelModel", PanelModel ?? "");
                            cmd.Parameters.AddWithValue("@PanelType", PanelType);
                            cmd.Parameters.AddWithValue("@PanelID", PanelID ?? "");
                            modified = Convert.ToInt32(cmd.ExecuteScalar());
                        }
                    }
                    else
                    {
                        // ==================================================
                        // GET EXISTING HEADER
                        // ==================================================
                        string getHeaderQuery = @"SELECT SrNoHeader FROM AlarmMasterHeaderPanel WHERE Client_Site = @ClientSite AND PanelModel = @PanelModel AND PanelType = @PanelType AND PanelID = @PanelID";
                      
                        using (SqlCommand cmd = new SqlCommand(getHeaderQuery, con))
                        {
                            cmd.Parameters.AddWithValue("@ClientSite", ClientSite ?? "");
                            cmd.Parameters.AddWithValue("@PanelModel", PanelModel ?? "");
                            cmd.Parameters.AddWithValue("@PanelType", PanelType);
                            cmd.Parameters.AddWithValue("@PanelID", PanelID ?? "");
                            object result = cmd.ExecuteScalar();
                        
                            if (result == null || result == DBNull.Value)
                            {
                                return Ok(new
                                {
                                    success = false,
                                    message = "Alarm Master Header not found."
                                });
                            }
                            modified = Convert.ToInt32(result);
                        }
                    }
                    // ==================================================
                    // INSERT DETAIL
                    // ==================================================
                    string insertDetailQuery = @"INSERT INTO AlarmMasterDetailPanel (RefSrNoHeader, Client_Site, PanelModel, PanelType, Alarm_Code, Alarm_Name, Alarm_Desc, Camera_Number, Alarm_Type, PanelID, Is_Critical, Is_Motion, Send_Mail) VALUES (@RefSrNoHeader, @Client_Site, @PanelModel, @PanelType, @Alarm_Code, @Alarm_Name, @Alarm_Desc, @Camera_Number, @Alarm_Type, @PanelID, @IsCritical, @IsMotion, @SendMail)";
                  
                    using (SqlCommand cmd = new SqlCommand(insertDetailQuery, con))
                    {
                        cmd.Parameters.AddWithValue("@RefSrNoHeader", modified);
                        cmd.Parameters.AddWithValue("@Client_Site", ClientSite ?? "");
                        // Same as your old code:
                        // Detail PanelModel uses PanelModelText
                        cmd.Parameters.AddWithValue("@PanelModel", PanelModelText ?? "");
                        cmd.Parameters.AddWithValue("@PanelType", PanelType);
                        cmd.Parameters.AddWithValue("@Alarm_Code", Alarm_Code ?? "");
                        cmd.Parameters.AddWithValue("@Alarm_Name", Alarm_Name ?? "");
                        cmd.Parameters.AddWithValue("@Alarm_Desc", Alarm_Desc ?? "");
                        cmd.Parameters.AddWithValue("@Camera_Number", Camera_Number ?? "");
                        cmd.Parameters.AddWithValue("@Alarm_Type", Alarm_Type ?? "");
                        cmd.Parameters.AddWithValue("@PanelID", PanelID ?? "");
                        cmd.Parameters.AddWithValue("@IsCritical", IsCritical ?? "");
                        cmd.Parameters.AddWithValue("@IsMotion", IsMotion ?? "");
                        cmd.Parameters.AddWithValue("@SendMail", SendMail ?? "");
                     
                        int recordsAffected = cmd.ExecuteNonQuery();
                        if (recordsAffected > 0)
                        {
                            return Ok(new
                            {
                                success = true,
                                message = "Data Update Success.",
                                RefSrNoHeader = modified
                            });
                        }
                        return Ok(new
                        {
                            success = false,
                            message = "No record was inserted."
                        });
                    }
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "Error while Updating Data",
                    error = ex.Message
                });
            }
        }

        [HttpPost]
        public IActionResult UpdateAlarmMasterDetailPanel(int RecordNo, string Alarm_Code, string Alarm_Name, string Alarm_Desc, string Camera_Number, string Alarm_Type, string IsCritical, string IsMotion, string SendMail)
        {
            try
            {
                string connectionString = _configuration.GetConnectionString("CAMSConnection");
                string query = @"Update AlarmMasterDetailPanel set Alarm_Code=@Alarm_Code,Alarm_Name=@Alarm_Name,Alarm_Desc=@Alarm_Desc, Camera_Number=@Camera_Number,Alarm_Type=@Alarm_Type,Is_Critical=@IsCritical,Is_Motion=@IsMotion,Send_Mail=@SendMail  where SrNo = @RecordNo";
              
                using (SqlConnection con = new SqlConnection(connectionString))
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@RecordNo", RecordNo);
                    cmd.Parameters.AddWithValue("@Alarm_Code", Alarm_Code ?? "");
                    cmd.Parameters.AddWithValue("@Alarm_Name", Alarm_Name ?? "");
                    cmd.Parameters.AddWithValue("@Alarm_Desc", Alarm_Desc ?? "");
                    cmd.Parameters.AddWithValue("@Camera_Number", Camera_Number ?? "");
                    cmd.Parameters.AddWithValue("@Alarm_Type", Alarm_Type ?? "");
                    cmd.Parameters.AddWithValue("@IsCritical", IsCritical ?? "");
                    cmd.Parameters.AddWithValue("@IsMotion", IsMotion ?? "");
                    cmd.Parameters.AddWithValue("@SendMail", SendMail ?? "");
                    con.Open();
                  
                    int recordsAffected = cmd.ExecuteNonQuery();
                    if (recordsAffected > 0)
                    {
                        return Ok(new
                        {
                            success = true,
                            message = "Data Update Success."
                        });
                    }
                    return Ok(new
                    {
                        success = false,
                        message = "No record found or no record was updated."
                    });
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "Error while Updating Data",
                    error = ex.Message
                });
            }
        }
    }
}