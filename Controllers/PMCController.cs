using ClosedXML.Excel;
using DocumentFormat.OpenXml.Spreadsheet;
using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;
using System.Xml.Linq;
using QuestPDF.Infrastructure;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using System;
using Colors = QuestPDF.Helpers.Colors;

namespace ICMS.Controllers
{
    public class PMCController : Controller
    {
        private readonly IWebHostEnvironment _environment;
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;
        public PMCController(ClientService clientService, IConfiguration configuration, IWebHostEnvironment environment)
        {
            _clientService = clientService;
            _configuration = configuration;
            _environment = environment;
            QuestPDF.Settings.License = LicenseType.Community;
        }

        public IActionResult PMC()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/views/PMC.cshtml");
        }

        // Code Page Routing
        public IActionResult PMCAddEdit()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/views/PMCAddEdit.cshtml");
        }

        [HttpGet]
        public JsonResult LoadSiteComboAsClient(string Client_site)
        {
            var data = new List<object>();

            string query = @"select SrNo, SiteName,DVR_IP,DVR_Port,Panel_ID,Panel_IP,Branch_Code,ActiveCameras,IsNull([Contact Number],'') as ContactNumber, NoofCamera from Panels where  CLIENT_SITE= @Client_site and UnderMaintainance not in('Dismantle') order by SiteName";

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
                                SRNO = rdr["SrNo"].ToString(),
                                SITENAME = rdr["SiteName"].ToString()
                            });
                        }
                    }
                }
            }

            return Json(data);
        }

        [HttpGet]
        public JsonResult LoadPMCEngineerList()
        {
            var data = new List<object>();

            string query = @"select * from MST_USER where UserType=5";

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
                                FIRSTNAME = rdr["FirstName"].ToString()
                            });
                        }
                    }
                }
            }

            return Json(data);
        }

        [HttpGet]
        public JsonResult LoadServiceTypeList()
        {
            var data = new List<object>();

            string query = @"select * from MST_ServiceType";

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
                                NAME = rdr["Name"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }


        [HttpGet]
        public JsonResult LoadSiteType()
        {
            var data = new List<object>();

            string query = @"select * from MST_SiteType";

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
                                NAME = rdr["Name"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }


        [HttpGet]
        public JsonResult getPanelTypeList()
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
                                PANELMODEL = rdr["Panel_Model"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }

        [HttpGet]
        public JsonResult getFireSystem()
        {
            var data = new List<object>();

            string query = @"select * from MST_FireSystem";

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
                                NAME = rdr["Name"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }

        [HttpGet]
        public JsonResult GetDVRModel()
        {
            var data = new List<object>();

            string query = @"select * from MST_DVRModel";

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
                                DVRMODEL = rdr["DVRModel"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }
        [HttpGet]
        public JsonResult getloadforupdate(string id)
        {
            var data = new List<object>();

            string query = @"Select [SrNo],[SiteName],[Branch_Code],[Address],[DVR_IP],Panels.[Zone],[DVR_PORT],[DVR_Model],[DVR_User],[DVR_Pass],[Contact Name]as ContactName ,[Contact Number]as ContactNumber,[Latitude],[Longitude],[Panel_ID],[NoofCamera],[ActiveCameras],[Door_Facing_Camera],[State],[StateID],[Selected_Cameras],[LiveCameras],[Client_Site],[Client_ID],[UnderMaintainance],[TwoWayNumber],[PoliceNo],[FireBrigadeNo],[Alternate_DVRIP],[Alternate_Panel_IP],[AmbulanceNo],[EmailID],[TwoWayNumber2],[city],Panel_IP, ProjectName ,[Client Circle] as ClientCircle,Pincode ,[Panel Manufacturer ID] as PanelManufacturerID, [Panel Manufacturer] as PanelManufacturer,[Panel Model] as PanelModel,[Panel Current Version] as PanelCurrentVersion,[Site ID] as SiteID , [MDN Number] as MDNNumber,[ATM 1 ID] as ATM1ID,[ATM 2 ID] as ATM2ID,[ATM 3 ID] as ATM3ID,[ATM 4 ID] as ATM4ID,[ATM 5 ID] as ATM5ID,[CRA Company] as CRACompany, [MSP Company] as MSPCompany,[HK Company] as HKCompany,[Installation Vendor] as InstallationVendor,[Project Co-ordinator] as ProjectCoordinator, [Project Lead] as ProjectLead,[Project Manager] as ProjectManager,[Visel Territory Name] as ViselTerritoryName,[Territory Manager Name] as TerritoryManagerName, Antenna,Subscription ,TypeATMBRANCH,AlarmTemplate,PanelType as PanelType, Panel_Port as  PanelPort ,IsNull(Digital_CH,0) as Digital_CH1 ,  Remark,(convert(nvarchar(10),Customer_LiveDate,103)) Customer_LiveDate,SiteID2,ServiceEngineerID from Panels INNER JOIN MST_State ON Panels.StateID=MST_State.StateCode Where SrNo = @id";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@id", id);

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                BRANCHCODE = rdr["Branch_Code"].ToString(),
                                ATM1ID = rdr["ATM1ID"].ToString(),
                                CITY = rdr["city"].ToString(),
                                STATENAME = rdr["State"].ToString(),
                                SITEID = rdr["SiteID"].ToString(),
                                ADDRESS = rdr["Address"].ToString()
                            });
                        }
                    }
                }
            }

            return Json(data);
        }

        [HttpGet]
        public JsonResult LoadPMgetPMCListCEngineerList(string ClientSite, int UserCode, string StartDate, string EndDate)
        {
            var data = new List<object>();

            string query;

            if (ClientSite == "0" && UserCode == 0)
            {
                query = "Select *,(convert(nvarchar(10),VisitDate,103) + ' ' + convert(nvarchar(10),VisitDate,108)) strVisitDate,(case when Main_Panel_functional = '1' then 'Working' else 'Not Working' end) strMain, (case when DVR = '1' then 'Working' else 'Not Working' end) strDvr, (case when HDD90_days_footage = '1' then 'Working' else 'Not Working' end) strHDD,(case when Camera1 = '1' then 'Working' else 'Not Working' end) strFirePanel, (case when Camera2 = '1' then 'Working' else 'Not Working' end) strIntrusionPanel, (case when Camera3 = '1'  then 'Working' else 'Not Working' end) strATMBranchLockerSmokeSensor, (case when Panic_Alarm_Switch = '1'  then 'Working' else 'Not Working' end) strATMBranchLockerPIRSensor, (case when Hooter = '1' then 'Working' else 'Not Working' end) ATMBranchGlassBreakSensor, (case when Twoway_Communicaton = '1' then 'Working' else 'Not Working' end) strATMMachineDoorVibrationThermalRemovalsensor, (case when Smoke_detector = '1' then 'Working' else 'Not Working' end) strBranchATM,(case when Glass_Door_Sensor = '1' then 'Working' else 'Not Working' end) strsounder,(case when Backroom_Door_Key_pad = '1' then 'Working' else 'Not Working' end) strmanual,(case when EML_Lock = '1' then 'Working' else 'Not Working' end) strBranchPanic, (case when UPS = '1' then 'Working' else 'Not Working' end) strserverroom,  (case when ATM_Sensor_Installed = '1'  then 'Working' else 'Not Working' end) strLockerdoor, (case when Hood_Door_Sensor_Installed = '1'  then 'Working' else 'Not Working' end) strATMbranch,(case when Chest_Door_sensor_Installed = '1'  then 'Working' else 'Not Working' end) strsiteonline,(case when Temperature_sensor_Installed = '1'  then 'Working' else 'Not Working' end) strdeskserver,(case when Battery_Backup = '1'  then 'Working' else 'Not Working' end) strBattery_Backup,FinalRemark, MST_USER.FirstName AS EngineerName1,TRN_PMCReport.ContactNo,CustomerName,EmployeeCode,EmployeeContactNo from TRN_PMCReport left outer JOIN Panels ON TRN_PMCReport.PanelSrNo =Panels.SrNo  LEFT OUTER JOIN MST_USER ON TRN_PMCReport.UserCode = MST_USER.Code  WHERE TRN_PMCReport.VisitDate >= @StartDate  AND TRN_PMCReport.VisitDate <  DATEADD(DAY, 1, @EndDate)";
            }
            else if (ClientSite == "0" && UserCode != 0)
            {
                query = "Select *,(convert(nvarchar(10),VisitDate,103) + ' ' + convert(nvarchar(10),VisitDate,108)) strVisitDate,(case when Main_Panel_functional = '1' then 'Working' else 'Not Working' end) strMain,(case when DVR = '1' then 'Working' else 'Not Working' end) strDvr,(case when HDD90_days_footage = '1' then 'Working' else 'Not Working' end) strHDD,(case when Camera1 = '1' then 'Working' else 'Not Working' end) strFirePanel,(case when Camera2 = '1' then 'Working' else 'Not Working' end) strIntrusionPanel,(case when Camera3 = '1'  then 'Working' else 'Not Working' end) strATMBranchLockerSmokeSensor,(case when Panic_Alarm_Switch = '1'  then 'Working' else 'Not Working' end) strATMBranchLockerPIRSensor,(case when Hooter = '1' then 'Working' else 'Not Working' end) ATMBranchGlassBreakSensor,(case when Twoway_Communicaton = '1' then 'Working' else 'Not Working' end) strATMMachineDoorVibrationThermalRemovalsensor,(case when Smoke_detector = '1' then 'Working' else 'Not Working' end) strBranchATM,(case when Glass_Door_Sensor = '1' then 'Working' else 'Not Working' end) strsounder,(case when Backroom_Door_Key_pad = '1' then 'Working' else 'Not Working' end) strmanual,(case when EML_Lock = '1' then 'Working' else 'Not Working' end) strBranchPanic, (case when UPS = '1' then 'Working' else 'Not Working' end) strserverroom,  (case when ATM_Sensor_Installed = '1'  then 'Working' else 'Not Working' end) strLockerdoor, (case when Hood_Door_Sensor_Installed = '1'  then 'Working' else 'Not Working' end) strATMbranch,(case when Chest_Door_sensor_Installed = '1'  then 'Working' else 'Not Working' end) strsiteonline,(case when Temperature_sensor_Installed = '1'  then 'Working' else 'Not Working' end) strdeskserver,(case when Battery_Backup = '1'  then 'Working' else 'Not Working' end) strBattery_Backup,FinalRemark, MST_USER.FirstName AS EngineerName1,TRN_PMCReport.ContactNo,CustomerName,EmployeeCode,EmployeeContactNo from TRN_PMCReport left outer JOIN Panels ON TRN_PMCReport.PanelSrNo =Panels.SrNo  LEFT OUTER JOIN MST_USER ON TRN_PMCReport.UserCode = MST_USER.Code  Where TRN_PMCReport.UserCode = @UserCode and TRN_PMCReport.VisitDate >= @StartDate  AND TRN_PMCReport.VisitDate <  DATEADD(DAY, 1, @EndDate )";
            }
            else if (ClientSite != "0" && UserCode == 0)
            {
                query = "Select *,(convert(nvarchar(10),VisitDate,103) + ' ' + convert(nvarchar(10),VisitDate,108)) strVisitDate,(case when Main_Panel_functional = '1' then 'Working' else 'Not Working' end) strMain, (case when DVR = '1' then 'Working' else 'Not Working' end) strDvr, (case when HDD90_days_footage = '1' then 'Working' else 'Not Working' end) strHDD, (case when Camera1 = '1' then 'Working' else 'Not Working' end) strFirePanel, (case when Camera2 = '1' then 'Working' else 'Not Working' end) strIntrusionPanel,(case when Camera3 = '1'  then 'Working' else 'Not Working' end) strATMBranchLockerSmokeSensor, (case when Panic_Alarm_Switch = '1'  then 'Working' else 'Not Working' end) strATMBranchLockerPIRSensor, (case when Hooter = '1' then 'Working' else 'Not Working' end) ATMBranchGlassBreakSensor, (case when Twoway_Communicaton = '1' then 'Working' else 'Not Working' end) strATMMachineDoorVibrationThermalRemovalsensor, (case when Smoke_detector = '1' then 'Working' else 'Not Working' end) strBranchATM, (case when Glass_Door_Sensor = '1' then 'Working' else 'Not Working' end) strsounder, (case when Backroom_Door_Key_pad = '1' then 'Working' else 'Not Working' end) strmanual, (case when EML_Lock = '1' then 'Working' else 'Not Working' end) strBranchPanic, (case when UPS = '1' then 'Working' else 'Not Working' end) strserverroom, (case when ATM_Sensor_Installed = '1'  then 'Working' else 'Not Working' end) strLockerdoor, (case when Hood_Door_Sensor_Installed = '1'  then 'Working' else 'Not Working' end) strATMbranch, (case when Chest_Door_sensor_Installed = '1'  then 'Working' else 'Not Working' end) strsiteonline (case when Temperature_sensor_Installed = '1'  then 'Working' else 'Not Working' end) strdeskserver,(case when Battery_Backup = '1'  then 'Working' else 'Not Working' end) strBattery_Backup,FinalRemark, MST_USER.FirstName AS EngineerName1,TRN_PMCReport.ContactNo,CustomerName,EmployeeCode,EmployeeContactNo from TRN_PMCReport left outer JOIN Panels ON TRN_PMCReport.PanelSrNo =Panels.SrNo  LEFT OUTER JOIN MST_USER ON TRN_PMCReport.UserCode = MST_USER.Code  Where TRN_PMCReport.Client_Site = @ClientSite  and TRN_PMCReport.VisitDate >= @StartDate  AND TRN_PMCReport.VisitDate <  DATEADD(DAY, 1, @EndDate )";
            }
            else
            {
                query = "Select *,(convert(nvarchar(10),VisitDate,103) + ' ' + convert(nvarchar(10),VisitDate,108)) strVisitDate,(case when Main_Panel_functional = '1' then 'Working' else 'Not Working' end) strMain,                 (case when DVR = '1' then 'Working' else 'Not Working' end) strDvr,                (case when HDD90_days_footage = '1' then 'Working' else 'Not Working' end) strHDD,(case when Camera1 = '1' then 'Working' else 'Not Working' end) strFirePanel,(case when Camera2 = '1' then 'Working' else 'Not Working' end) strIntrusionPanel,(case when Camera3 = '1'  then 'Working' else 'Not Working' end) strATMBranchLockerSmokeSensor,(case when Panic_Alarm_Switch = '1'  then 'Working' else 'Not Working' end) strATMBranchLockerPIRSensor,(case when Hooter = '1' then 'Working' else 'Not Working' end) ATMBranchGlassBreakSensor,(case when Twoway_Communicaton = '1' then 'Working' else 'Not Working' end) strATMMachineDoorVibrationThermalRemovalsensor,(case when Smoke_detector = '1' then 'Working' else 'Not Working' end) strBranchATM,(case when Glass_Door_Sensor = '1' then 'Working' else 'Not Working' end) strsounder,(case when Backroom_Door_Key_pad = '1' then 'Working' else 'Not Working' end) strmanual,(case when EML_Lock = '1' then 'Working' else 'Not Working' end) strBranchPanic,(case when UPS = '1' then 'Working' else 'Not Working' end) strserverroom, (case when ATM_Sensor_Installed = '1'  then 'Working' else 'Not Working' end) strLockerdoor, (case when Hood_Door_Sensor_Installed = '1'  then 'Working' else 'Not Working' end) strATMbranch, (case when Chest_Door_sensor_Installed = '1'  then 'Working' else 'Not Working' end) strsiteonline,                (case when Temperature_sensor_Installed = '1'  then 'Working' else 'Not Working' end) strdeskserver, (case when Battery_Backup = '1'  then 'Working' else 'Not Working' end) strBattery_Backup, FinalRemark, MST_USER.FirstName AS EngineerName1,TRN_PMCReport.ContactNo,CustomerName,EmployeeCode,EmployeeContactNo  from  TRN_PMCReport left outer JOIN Panels ON TRN_PMCReport.PanelSrNo =Panels.SrNo  LEFT OUTER JOIN MST_USER ON TRN_PMCReport.UserCode = MST_USER.Code  Where TRN_PMCReport.Client_Site = @ClientSite and UserCode= @UserCode and TRN_PMCReport.VisitDate >= @StartDate AND TRN_PMCReport.VisitDate <  DATEADD(DAY, 1, @EndDate)";
            }

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@ClientSite", ClientSite);
                    cmd.Parameters.AddWithValue("@UserCode", UserCode);
                    cmd.Parameters.AddWithValue("@StartDate", StartDate);
                    cmd.Parameters.AddWithValue("@EndDate", EndDate);

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                TRANNO = rdr["TranNo"].ToString(),
                                CLIENTSITE = rdr["Client_Site"].ToString(),
                                STRVISITDATE = rdr["strVisitDate"].ToString(),
                                ENGINEERNAME = rdr["EngineerName1"].ToString(),
                                CONTACTNO = rdr["ContactNo"].ToString(),
                                CUSTOMERNAME = rdr["CustomerName"].ToString(),
                                EMPLOYEECONTACTNO = rdr["EmployeeContactNo"].ToString(),
                                SITENAME = rdr["SiteName"].ToString(),
                                BRANCHCODE = rdr["Branch_Code"].ToString(),
                                CITY = rdr["city"].ToString(),
                                STATE = rdr["STATE"].ToString(),
                                SERVICETYPE = rdr["ServiceType"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }

        [HttpGet]
        public JsonResult GetPMCData(string id)
        {
            var data = new List<object>();

            string query = @"select *,MST_State.StateName as StateName,Panels.[ATM 1 ID] as ATM1ID ,Panels.[Site ID] as SiteID, (convert(nvarchar(10),TRN_PMCReport.VisitDate,103)) strVisitDate from TRN_PMCReport left outer JOIN Panels ON TRN_PMCReport.PanelSrNo =Panels.SrNo INNER JOIN MST_State ON Panels.StateID=MST_State.StateCode Where TranNo=@id";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@id", id);

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                BRANCHCODE = rdr["Branch_Code"].ToString(),
                                ATM1ID = rdr["ATM1ID"].ToString(),
                                CAMERANO = rdr["CameraNo"].ToString(),
                                ZONENO = rdr["Zone_No"].ToString(),
                                ZONE = rdr["Zone"].ToString(),
                                CCTVSYSTEM = rdr["CCTVSystem"].ToString(),
                                FIRESYSTEM = rdr["FireSystem"].ToString(),
                                INTRUSIONSYSTEM = rdr["IntrusionSystem"].ToString(),
                                SITETYPE = rdr["SiteType"].ToString(),
                                SERVICETYPE = rdr["ServiceType"].ToString(),
                                EMPLOYEECONTACTNO = rdr["EmployeeContactNo"].ToString(),
                                EMPLOYEECODE = rdr["EmployeeCode"].ToString(),
                                CUSTOMERNAME = rdr["CustomerName"].ToString(),
                                CONTACTNO = rdr["ContactNo"].ToString(),
                                ENGINEERNAME = rdr["EngineerName"].ToString(),
                                FINALREMARK = rdr["FinalRemark"].ToString(),
                                BATTERYBACKUP = rdr["Battery_Backup"].ToString(),
                                TEMPERATURESENNSORINSTALLED = rdr["Temperature_sensor_Installed"].ToString(),
                                CHESTDOORSENSORINSTALLED = rdr["Chest_Door_sensor_Installed"].ToString(),
                                HOODDOORSENSORINSTALLED = rdr["Hood_Door_Sensor_Installed"].ToString(),
                                ATMSENSORINSTALLED = rdr["ATM_Sensor_Installed"].ToString(),
                                UPS = rdr["UPS"].ToString(),
                                EMLLOCK = rdr["EML_Lock"].ToString(),
                                BACKROOMDOORKEYPAD = rdr["Backroom_Door_Key_pad"].ToString(),
                                GLASSDOORSENSOR = rdr["Glass_Door_Sensor"].ToString(),
                                SMOKEDETECTOR = rdr["Smoke_detector"].ToString(),
                                TWOWAYCOMMUNICATION = rdr["Twoway_Communicaton"].ToString(),
                                HOOTER = rdr["Hooter"].ToString(),
                                PANICALARMSWITCH = rdr["Panic_Alarm_Switch"].ToString(),
                                CAMERA3 = rdr["Camera3"].ToString(),
                                CAMERA2 = rdr["Camera2"].ToString(),
                                CAMERA1 = rdr["Camera1"].ToString(),
                                HDD90DAYSFOOTAGE = rdr["HDD90_days_footage"].ToString(),
                                DVR = rdr["DVR"].ToString(),
                                MAINPANELFUNCTIONAL = rdr["Main_Panel_functional"].ToString(),
                                STRVISITDATE = rdr["strVisitDate"].ToString(),
                                PANELSRNO = rdr["PanelSrNo"].ToString(),
                                CLIENTSITE = rdr["Client_Site"].ToString(),
                                ADDRESS = rdr["Address"].ToString(),
                                SITEID = rdr["SiteID"].ToString(),
                                STATENAME = rdr["StateName"].ToString(),
                                CITY = rdr["city"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }

        // Save and Update
        [HttpPost]
        public IActionResult InsertPMC(int TranNo, string Client_Site, string PanelSrNo, string VisitDate, string Main_Panel_functional, string DVR, string HDD90_days_footage, string Camera1, string Camera2, string Camera3, string Panic_Alarm_Switch, string Hooter, string Twoway_Communicaton, string Smoke_detector, string Glass_Door_Sensor, string Backroom_Door_Key_pad, string EML_Lock, string UPS, string ATM_Sensor_Installed, string Hood_Door_Sensor_Installed, string Chest_Door_sensor_Installed, string Temperature_sensor_Installed, string Battery_Backup, string FinalRemark, string EngineerName, string ContactNo, string CustomerName, string EmployeeCode, string EmployeeContactNo, string ServiceType, string Sitetype, string IntrusionSystem, string FireSystem, string CCTVSystem, string Zone, string Zone_No, string CameraNo, int UserCode)
        {
            try
            {

                string query = TranNo == 0 ? @"INSERT INTO TRN_PMCReport(TranDate, Client_Site, PanelSrNo, VisitDate, Main_Panel_functional, DVR,HDD90_days_footage,Camera1,Camera2,Camera3,Panic_Alarm_Switch,Hooter,Twoway_Communicaton,Smoke_detector,Glass_Door_Sensor,Backroom_Door_Key_pad,EML_Lock,UPS,ATM_Sensor_Installed, Hood_Door_Sensor_Installed,Chest_Door_sensor_Installed,Temperature_sensor_Installed,Battery_Backup,FinalRemark,EngineerName,ContactNo,CustomerName,EmployeeCode,EmployeeContactNo ,ServiceType,Sitetype,IntrusionSystem,FireSystem,CCTVSystem,Zone,Zone_No,CameraNo, UserCode) VALUES (getDate(),@Client_Site,@PanelSrNo,@VisitDate,@Main_Panel_functional,@DVR,@HDD90_days_footage,@Camera1,@Camera2,@Camera3,@Panic_Alarm_Switch,@Hooter,@Twoway_Communicaton,@Smoke_detector,@Glass_Door_Sensor,@Backroom_Door_Key_pad,@EML_Lock,@UPS,@ATM_Sensor_Installed, @Hood_Door_Sensor_Installed,@Chest_Door_sensor_Installed,@Temperature_sensor_Installed,@Battery_Backup,@FinalRemark,@EngineerName,@ContactNo,@CustomerName,@EmployeeCode,@EmployeeContactNo,@ServiceType,@Sitetype,@IntrusionSystem,@FireSystem,@CCTVSystem,@Zone,@Zone_No,@CameraNo, @UserCode)"
                                           : @"Update TRN_PMCReport set VisitDate = @VisitDate, Main_Panel_functional=@Main_Panel_functional,DVR=@DVR,HDD90_days_footage=@HDD90_days_footage, Camera1=@Camera1,Camera2=@Camera2,Camera3=@Camera3,Panic_Alarm_Switch=@Panic_Alarm_Switch, Hooter=@Hooter,Twoway_Communicaton=@Twoway_Communicaton,Smoke_detector=Smoke_detector, Glass_Door_Sensor=@Glass_Door_Sensor,Backroom_Door_Key_pad=@Backroom_Door_Key_pad, EML_Lock=@EML_Lock,UPS=@UPS,ATM_Sensor_Installed=@ATM_Sensor_Installed, Hood_Door_Sensor_Installed=@Hood_Door_Sensor_Installed, Chest_Door_sensor_Installed=@Chest_Door_sensor_Installed, Temperature_sensor_Installed=@Temperature_sensor_Installed,Battery_Backup=@Battery_Backup,FinalRemark=@FinalRemark,EngineerName=@EngineerName,ContactNo=@ContactNo,CustomerName=@CustomerName,EmployeeCode=@EmployeeCode,EmployeeContactNo=@EmployeeContactNo ,ServiceType=@ServiceType,Sitetype=@Sitetype,IntrusionSystem=@IntrusionSystem,FireSystem=@FireSystem,CCTVSystem=@CCTVSystem,Zone=@Zone,Zone_No=@Zone_No,CameraNo=@CameraNo where TranNo =@TranNo";

                using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
                {
                    con.Open();

                    using (SqlCommand cmd = new SqlCommand(query, con))
                    {
                        cmd.Parameters.AddWithValue("@TranNo", TranNo);
                        cmd.Parameters.AddWithValue("@Client_Site", Client_Site);
                        cmd.Parameters.AddWithValue("@PanelSrNo", PanelSrNo);
                        cmd.Parameters.AddWithValue("@VisitDate", VisitDate);
                        cmd.Parameters.AddWithValue("@Main_Panel_functional", Main_Panel_functional);
                        cmd.Parameters.AddWithValue("@DVR", DVR);
                        cmd.Parameters.AddWithValue("@HDD90_days_footage", HDD90_days_footage);
                        cmd.Parameters.AddWithValue("@Camera1", Camera1);
                        cmd.Parameters.AddWithValue("@Camera2", Camera2);
                        cmd.Parameters.AddWithValue("@Camera3", Camera3);
                        cmd.Parameters.AddWithValue("@Panic_Alarm_Switch", Panic_Alarm_Switch);
                        cmd.Parameters.AddWithValue("@Hooter", Hooter);
                        cmd.Parameters.AddWithValue("@Twoway_Communicaton", Twoway_Communicaton);
                        cmd.Parameters.AddWithValue("@Smoke_detector", Smoke_detector);
                        cmd.Parameters.AddWithValue("@Glass_Door_Sensor", Glass_Door_Sensor);
                        cmd.Parameters.AddWithValue("@Backroom_Door_Key_pad", Backroom_Door_Key_pad);
                        cmd.Parameters.AddWithValue("@EML_Lock", EML_Lock);
                        cmd.Parameters.AddWithValue("@UPS", UPS);
                        cmd.Parameters.AddWithValue("@ATM_Sensor_Installed", ATM_Sensor_Installed);
                        cmd.Parameters.AddWithValue("@Hood_Door_Sensor_Installed", Hood_Door_Sensor_Installed);
                        cmd.Parameters.AddWithValue("@Chest_Door_sensor_Installed", Chest_Door_sensor_Installed);
                        cmd.Parameters.AddWithValue("@Temperature_sensor_Installed", Temperature_sensor_Installed);
                        cmd.Parameters.AddWithValue("@Battery_Backup", Battery_Backup);
                        cmd.Parameters.AddWithValue("@FinalRemark", FinalRemark);
                        cmd.Parameters.AddWithValue("@EngineerName", EngineerName);
                        cmd.Parameters.AddWithValue("@ContactNo", ContactNo);
                        cmd.Parameters.AddWithValue("@CustomerName", CustomerName);
                        cmd.Parameters.AddWithValue("@EmployeeCode", EmployeeCode);
                        cmd.Parameters.AddWithValue("@EmployeeContactNo", EmployeeContactNo);
                        cmd.Parameters.AddWithValue("@ServiceType", ServiceType);
                        cmd.Parameters.AddWithValue("@Sitetype", Sitetype);
                        cmd.Parameters.AddWithValue("@IntrusionSystem", IntrusionSystem);
                        cmd.Parameters.AddWithValue("@FireSystem", FireSystem);
                        cmd.Parameters.AddWithValue("@CCTVSystem", CCTVSystem);
                        cmd.Parameters.AddWithValue("@Zone", Zone);
                        cmd.Parameters.AddWithValue("@Zone_No", Zone_No);
                        cmd.Parameters.AddWithValue("@CameraNo", CameraNo);
                        cmd.Parameters.AddWithValue("@UserCode", UserCode);

                        int rowsAffected = cmd.ExecuteNonQuery();

                        if (rowsAffected > 0)
                        {
                            return Ok(new
                            {
                                success = true,
                                message = "Data Update Success."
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
        // ============================================================
        // GET PMC DATA
        // ============================================================

        private DataTable GetPMCDataTable(string id)
        {
            DataTable dt = new DataTable();

            string connectionString = _configuration.GetConnectionString("CAMSConnection");

            if (string.IsNullOrWhiteSpace(connectionString))
            {
                throw new Exception("CAMSConnection is not configured in appsettings.json.");
            }

            string query = @"SELECT TRN_PMCReport.*, MST_State.StateName AS StateName, Panels.[ATM 1 ID] AS ATM1ID, Panels.[Site ID] AS SiteID, CONVERT(NVARCHAR(10), TRN_PMCReport.VisitDate,103) AS strVisitDate FROM TRN_PMCReport LEFT OUTER JOIN Panels ON TRN_PMCReport.PanelSrNo = Panels.SrNo INNER JOIN MST_State ON Panels.StateID = MST_State.StateCode WHERE TRN_PMCReport.TranNo = @TranNo";

            using (SqlConnection con = new SqlConnection(connectionString))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.Add("@TranNo", SqlDbType.NVarChar).Value = id ?? "";

                    using (SqlDataAdapter da = new SqlDataAdapter(cmd))
                    {
                        da.Fill(dt);
                    }
                }
            }

            return dt;
        }

        [HttpGet]
        public IActionResult GeneratePMCExcel(string id)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(id))
                {
                    return Json(new
                    {
                        success = false,
                        message = "ID is required."
                    });
                }

                // ====================================================
                // GET DATA
                // ====================================================

                DataTable dt = GetPMCDataTable(id);

                if (dt == null || dt.Rows.Count == 0)
                {
                    return Json(new
                    {
                        success = false,
                        message = "No PMC data found."
                    });
                }

                DataRow row = dt.Rows[0];

                // ====================================================
                // REPORT FOLDER
                // ====================================================

                string reportFolder = Path.Combine(_environment.WebRootPath, "PMCReport");

                if (!Directory.Exists(reportFolder))
                {
                    Directory.CreateDirectory(reportFolder);
                }

                // ====================================================
                // PDF FILE NAME
                // ====================================================

                string timeStamp = DateTime.Now.ToString("yyyyMMddHHmmssfff");

                string pdfFileName = "PMC_Report_" + timeStamp + ".pdf";

                string pdfPath = Path.Combine(reportFolder, pdfFileName);

                // ====================================================
                // LOGO
                // ====================================================

                string logoPath = Path.Combine(_environment.WebRootPath, "PMCTemplate", "ServiceReport_Logo.png");

                byte[] logoBytes = null;

                if (System.IO.File.Exists(logoPath))
                {
                    logoBytes = System.IO.File.ReadAllBytes(logoPath);
                }

                // ====================================================
                // LOCAL VALUE FUNCTION
                // ====================================================

                string GetValue(string columnName)
                {
                    if (!row.Table.Columns.Contains(columnName))
                        return "";

                    if (row[columnName] == null || row[columnName] == DBNull.Value) return "";

                    if (row[columnName] is DateTime date)
                    {
                        return date.ToString("dd-MM-yyyy HH:mm");
                    }

                    return Convert.ToString(row[columnName]) ?? "";
                }

                // ====================================================
                // LOCAL IMAGE FUNCTION
                // ====================================================

                byte[] GetImage(string columnName)
                {
                    try
                    {
                        if (!row.Table.Columns.Contains(columnName))
                            return null;

                        object value = row[columnName];

                        if (value == null || value == DBNull.Value)
                            return null;

                        if (value is byte[] imageBytes)
                        {
                            if (imageBytes.Length == 0)
                                return null;

                            return imageBytes;
                        }

                        string base64 = Convert.ToString(value);

                        if (string.IsNullOrWhiteSpace(base64))
                            return null;

                        base64 = base64.Trim();

                        if (base64.StartsWith("\"") && base64.EndsWith("\"") && base64.Length > 1)
                        {
                            base64 = base64.Substring(1, base64.Length - 2);
                        }

                        int commaIndex = base64.IndexOf(',');

                        if (base64.StartsWith("data:image", StringComparison.OrdinalIgnoreCase) && commaIndex >= 0)
                        {
                            base64 = base64.Substring(commaIndex + 1);
                        }

                        if (base64.Contains("%"))
                        {
                            base64 = System.Net.WebUtility.UrlDecode(base64);
                        }

                        base64 = base64.Replace("\r", "").Replace("\n", "").Replace("\t", "").Replace(" ", "");

                        int mod4 = base64.Length % 4;

                        if (mod4 > 0)
                        {
                            base64 = base64.PadRight(base64.Length + (4 - mod4), '=');
                        }

                        return Convert.FromBase64String(base64);
                    }
                    catch
                    {
                        return null;
                    }
                }

                // ====================================================
                // IMAGES
                // ====================================================

                byte[] engineerPhoto = GetImage("PhotoBase64StringEngineerImage");

                byte[] engineerSign = GetImage("PhotoBase64StringEngineersign");

                byte[] customerPhoto = GetImage("PhotoBase64StringBMImage");

                byte[] customerSign = GetImage("PhotoBase64StringBMSign");

                // ====================================================
                // CREATE PDF
                // ====================================================

                Document.Create(document =>
                {
                    document.Page(page =>
                    {
                        page.Size(PageSizes.A4);

                        page.Margin(7);

                        page.DefaultTextStyle(x => x.FontFamily("Arial").FontSize(6.6f).FontColor(Colors.Black));

                        page.Content()
                            .Column(column =>
                            {
                                column.Spacing(0);

                                // ====================================================
                                // HEADER
                                // ====================================================

                                column.Item().Border(1).BorderColor(Colors.Black).Row(header =>
                                    {
                                        header.ConstantItem(80).Height(38).Padding(2).Element(x =>
                                            {
                                                if (logoBytes != null && logoBytes.Length > 0)
                                                {
                                                    x.AlignCenter().AlignMiddle().Image(logoBytes).FitArea();
                                                }
                                            });

                                        header.RelativeItem().BorderLeft(1).BorderColor(Colors.Black).Column(x =>
                                            {
                                                x.Item().MinHeight(19).BorderBottom(1).BorderColor(Colors.Black).AlignCenter().AlignMiddle().Text("Boparai’s Martial Security Pvt. Ltd.").Bold().FontColor(Colors.Black).FontSize(9);

                                                x.Item().MinHeight(19).AlignCenter().AlignMiddle().Text("Service Report").Bold().FontColor(Colors.Black).FontSize(8.5f);
                                            });
                                    });

                                // ====================================================
                                // CUSTOMER DETAILS HEADER
                                // ====================================================

                                column.Item().MinHeight(15).BorderLeft(1).BorderRight(1).BorderBottom(1).BorderColor(Colors.Black).Background("#E7E6E6").AlignCenter().AlignMiddle().Text("Customer Details").Bold().FontColor(Colors.Black).FontSize(7.3f);

                                // ====================================================
                                // CUSTOMER DETAILS
                                // ====================================================

                                column.Item()
                                    .Table(table =>
                                    {
                                        table.ColumnsDefinition(
                                            columns =>
                                            {
                                                columns.ConstantColumn(85);
                                                columns.RelativeColumn();
                                                columns.ConstantColumn(85);
                                                columns.RelativeColumn();
                                            });

                                        table.Cell().MinHeight(34).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(2).AlignMiddle().Text("Branch Name").Bold().FontColor(Colors.Black).FontSize(6.5f);

                                        table.Cell().MinHeight(34).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(2).AlignMiddle().Text(GetValue("SiteName")).FontColor(Colors.Black).FontSize(6.6f);

                                        table.Cell().MinHeight(34).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(2).AlignMiddle().Text("Address").Bold().FontColor(Colors.Black).FontSize(6.5f);

                                        table.Cell().MinHeight(34).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(2).AlignMiddle().Text(GetValue("Address")).FontColor(Colors.Black).FontSize(6.6f);

                                        table.Cell().MinHeight(16).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(2).AlignMiddle().Text("Loc. Code").Bold().FontColor(Colors.Black).FontSize(6.5f);

                                        table.Cell().MinHeight(16).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(2).AlignMiddle().Text(GetValue("SiteID")).FontColor(Colors.Black).FontSize(6.6f);

                                        table.Cell().MinHeight(16).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(2).AlignMiddle().Text("Visit Date & Time").Bold().FontColor(Colors.Black).FontSize(6.5f);

                                        table.Cell().MinHeight(16).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(2).AlignMiddle().Text(GetValue("VisitDate")).FontColor(Colors.Black).FontSize(6.6f);
                                    });

                                // ====================================================
                                // SERVICE DETAILS
                                // ====================================================

                                column.Item().MinHeight(15).Border(1).BorderColor(Colors.Black).Background("#E7E6E6").AlignCenter().AlignMiddle().Text("Service Details").Bold().FontColor(Colors.Black).FontSize(7.3f);

                                column.Item()
                                    .Table(table =>
                                    {
                                        table.ColumnsDefinition(
                                            columns =>
                                            {
                                                columns.ConstantColumn(85);
                                                columns.RelativeColumn();
                                                columns.ConstantColumn(85);
                                                columns.RelativeColumn();
                                            });

                                        table.Cell().MinHeight(16).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(2).AlignMiddle().Text("Type of service").Bold().FontColor(Colors.Black);

                                        table.Cell().MinHeight(16).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(2).AlignMiddle().Text(GetValue("ServiceType")).FontColor(Colors.Black);

                                        table.Cell().MinHeight(16).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(2).AlignMiddle().Text("Site Type").Bold().FontColor(Colors.Black);

                                        table.Cell().MinHeight(16).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(2).AlignMiddle().Text(GetValue("SiteType")).FontColor(Colors.Black);
                                    });

                                // ====================================================
                                // SYSTEM DETAILS
                                // ====================================================

                                column.Item().MinHeight(15).Border(1).BorderColor(Colors.Black).Background("#E7E6E6").AlignCenter().AlignMiddle().Text("System Details").Bold().FontColor(Colors.Black).FontSize(7.3f);

                                column.Item()
                                    .Table(table =>
                                    {
                                        table.ColumnsDefinition(
                                            columns =>
                                            {
                                                columns.ConstantColumn(85);
                                                columns.RelativeColumn();
                                                columns.ConstantColumn(85);
                                                columns.RelativeColumn();
                                            });

                                        table.Cell().MinHeight(15).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(1).AlignMiddle().Text("Intrusion System").Bold().FontColor(Colors.Black);

                                        table.Cell().MinHeight(15).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(1).AlignMiddle().Text(GetValue("IntrusionSystem")).FontColor(Colors.Black);

                                        table.Cell().MinHeight(15).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(1).AlignMiddle().Text("No of Zone").Bold().FontColor(Colors.Black);

                                        table.Cell().MinHeight(15).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(1).AlignMiddle().Text(GetValue("Zone")).FontColor(Colors.Black);

                                        table.Cell().MinHeight(15).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(1).AlignMiddle().Text("Fire System").Bold().FontColor(Colors.Black);

                                        table.Cell().MinHeight(15).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(1).AlignMiddle().Text(GetValue("FireSystem")).FontColor(Colors.Black);

                                        table.Cell().MinHeight(15).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(1).AlignMiddle().Text("No of Zone").Bold().FontColor(Colors.Black);

                                        table.Cell().MinHeight(15).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(1).AlignMiddle().Text(GetValue("Zone_No")).FontColor(Colors.Black);

                                        table.Cell().MinHeight(15).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(1).AlignMiddle().Text("CCTV System").Bold().FontColor(Colors.Black);

                                        table.Cell().MinHeight(15).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(1).AlignMiddle().Text(GetValue("CCTVSystem")).FontColor(Colors.Black);

                                        table.Cell().MinHeight(15).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(1).AlignMiddle().Text("No of camera").Bold().FontColor(Colors.Black);

                                        table.Cell().MinHeight(15).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(1).AlignMiddle().Text(GetValue("CameraNo")).FontColor(Colors.Black);
                                    });

                                // ====================================================
                                // CHECK LIST HEADER
                                // ====================================================

                                column.Item().MinHeight(15).Border(1).BorderColor(Colors.Black).Background("#E7E6E6").AlignCenter().AlignMiddle().Text("Check List").Bold().FontColor(Colors.Black).FontSize(7.3f);

                                // ====================================================
                                // CHECK LIST
                                // ====================================================

                                column.Item()
                                    .Table(table =>
                                    {
                                        table.ColumnsDefinition(
                                            columns =>
                                            {
                                                columns.ConstantColumn(32);
                                                columns.RelativeColumn(3.25f);
                                                columns.ConstantColumn(55);
                                                columns.ConstantColumn(62);
                                                columns.RelativeColumn(1.25f);
                                            });

                                        string[] headers = { "Sr No", "Description", "Working", "Not-Working", "Remark" };

                                        foreach (string h in headers)
                                        {
                                            table.Cell().MinHeight(15).Border(1).BorderColor(Colors.Black).Background("#F2F2F2").PaddingVertical(1).AlignCenter().AlignMiddle().Text(h).Bold().FontColor(Colors.Black).FontSize(6.2f);
                                        }

                                        var checklist = new[]
                                        {
                                    new { No = 1, Description = "All Camera", Status = "Main_Panel_functional", Remark = "AllCameraRemark" },
                                    new { No = 2, Description = "NVR / DVR", Status = "DVR", Remark = "NVRDVRRemark" },
                                    new { No = 3, Description = "HDD", Status = "HDD90_days_footage", Remark = "HDDRemark" },
                                    new { No = 4, Description = "Fire Panel", Status = "Camera1", Remark = "FirePanelRemark" },
                                    new { No = 5, Description = "Intrusion Panel", Status = "Camera2", Remark = "IntrusionPanelRemark" },
                                    new { No = 6, Description = "ATM / Branch / Locker Smoke Sensor", Status = "Camera3", Remark = "LockerSmokeSensorRemark" },
                                    new { No = 7, Description = "ATM / Branch / Locker PIR Sensor", Status = "Panic_Alarm_Switch", Remark = "LockerPIRSensorRemark" },
                                    new { No = 8, Description = "ATM / Branch Glass Break Sensor", Status = "Hooter", Remark = "GlassBreakSensorRemark" },
                                    new { No = 9, Description = "ATM Machine Door / Vibration / Thermal / Removal sensor", Status = "Twoway_Communicaton", Remark = "RemovalSensorRemark" },
                                    new { No = 10, Description = "Branch / ATM Shutter Sensor", Status = "Smoke_detector", Remark = "BranchATMShutterSensorRemark" },
                                    new { No = 11, Description = "Sounder for Alarm", Status = "Glass_Door_Sensor", Remark = "SounderForAlarmRemark" },
                                    new { No = 12, Description = "Manual Call Point", Status = "Backroom_Door_Key_pad", Remark = "ManualCallPointRemark" },
                                    new { No = 13, Description = "ATM / Branch Panic/Help Button", Status = "EML_Lock", Remark = "HelpButtonRemark" },
                                    new { No = 14, Description = "Server room / Gold Loan Magnetic Lock", Status = "UPS", Remark = "GoldLoanMagneticLockRemark" },
                                    new { No = 15, Description = "Locker Door / Vibration Sensor", Status = "ATM_Sensor_Installed", Remark = "VibrationSensorRemark" },
                                    new { No = 16, Description = "ATM / Branch Two-way communication", Status = "Hood_Door_Sensor_Installed", Remark = "TwoWayCommunicationRemark" },
                                    new { No = 17, Description = "Site Online", Status = "Chest_Door_sensor_Installed", Remark = "SiteOnlineRemark" },
                                    new { No = 18, Description = "Monitor on Manager Desk / Server", Status = "Temperature_sensor_Installed", Remark = "ManagerDeskServerRemark" },
                                    new { No = 19, Description = "Battery Backup Available", Status = "Battery_Backup", Remark = "BatteryBackupAvailableRemark" }
                                        };

                                        foreach (var item in checklist)
                                        {
                                            string status = GetValue(item.Status).Trim().ToLowerInvariant();

                                            bool working = status == "yes" || status == "1" || status == "true" || status == "working" || status == "ok";

                                            bool notWorking = status == "no" || status == "0" || status == "false" || status == "not working" || status == "not-working";

                                            table.Cell().MinHeight(12).Border(1).BorderColor(Colors.Black).PaddingVertical(1).AlignCenter().AlignMiddle().Text(item.No.ToString()).FontColor(Colors.Black).FontSize(6);

                                            table.Cell().MinHeight(12).Border(1).BorderColor(Colors.Black).PaddingHorizontal(2).PaddingVertical(1).AlignMiddle().Text(item.Description).FontColor(Colors.Black).FontSize(6);

                                            table.Cell().MinHeight(12).Border(1).BorderColor(Colors.Black).PaddingVertical(1).AlignCenter().AlignMiddle().Text(working ? "YES" : "").Bold().FontColor(Colors.Black).FontSize(6);

                                            table.Cell().MinHeight(12).Border(1).BorderColor(Colors.Black).PaddingVertical(1).AlignCenter().AlignMiddle().Text(notWorking ? "NO" : "").Bold().FontColor(Colors.Black).FontSize(6);

                                            table.Cell().MinHeight(12).Border(1).BorderColor(Colors.Black).PaddingHorizontal(2).PaddingVertical(1).AlignMiddle().Text(GetValue(item.Remark)).FontColor(Colors.Black).FontSize(5.7f);
                                        }
                                    });

                                // ====================================================
                                // FINAL REMARK
                                // ====================================================

                                column.Item().Table(table =>
                                    {
                                        table.ColumnsDefinition(columns => { columns.ConstantColumn(85); columns.RelativeColumn(); });

                                        table.Cell().MinHeight(20).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(2).AlignMiddle().Text("Final Remark").Bold().FontColor(Colors.Black).FontSize(6.3f);

                                        table.Cell().MinHeight(20).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(2).AlignMiddle().Text(GetValue("FinalRemark")).FontColor(Colors.Black).FontSize(6.4f);
                                    });

                                // ====================================================
                                // ENGINEER DETAILS
                                // ====================================================

                                column.Item().Table(table =>
                                    {
                                        table.ColumnsDefinition(columns => { columns.ConstantColumn(85); columns.RelativeColumn(); columns.ConstantColumn(82); columns.ConstantColumn(82); });

                                        table.Cell().MinHeight(17).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(2).AlignMiddle().Text("Eng. Name").Bold().FontColor(Colors.Black);

                                        table.Cell().MinHeight(17).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(2).AlignMiddle().Text(GetValue("EngineerName")).FontColor(Colors.Black);

                                        table.Cell().RowSpan(2).Height(34).Border(1).BorderColor(Colors.Black).Padding(1).Element(x =>
                                            {
                                                if (engineerPhoto != null && engineerPhoto.Length > 0)
                                                {
                                                    x.AlignCenter().AlignMiddle().Image(engineerPhoto).FitArea();
                                                }
                                                else
                                                {
                                                    x.AlignCenter().AlignMiddle().Text("Engineer Photo").FontColor(Colors.Black).FontSize(5);
                                                }
                                            });

                                        table.Cell().RowSpan(2).Height(34).Border(1).BorderColor(Colors.Black).Padding(1).Element(x =>
                                            {
                                                if (engineerSign != null && engineerSign.Length > 0)
                                                {
                                                    x.AlignCenter().AlignMiddle().Image(engineerSign).FitArea();
                                                }
                                                else
                                                {
                                                    x.AlignCenter().AlignMiddle().Text("Engineer Sign").FontColor(Colors.Black).FontSize(5);
                                                }
                                            });

                                        table.Cell().MinHeight(17).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(2).AlignMiddle().Text("Contact No").Bold().FontColor(Colors.Black);

                                        table.Cell().MinHeight(17).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(2).AlignMiddle().Text(GetValue("ContactNo")).FontColor(Colors.Black);
                                    });

                                // ====================================================
                                // CUSTOMER DETAILS / PHOTO / SIGN
                                // ====================================================

                                column.Item()
                                    .Table(table =>
                                    {
                                        table.ColumnsDefinition(columns =>
                                            {
                                                columns.ConstantColumn(85);
                                                columns.RelativeColumn();
                                                columns.ConstantColumn(82);
                                                columns.ConstantColumn(82);
                                            });

                                        table.Cell().MinHeight(17).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(2).AlignMiddle().Text("Customer Name").Bold().FontColor(Colors.Black);

                                        table.Cell().MinHeight(17).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(2).AlignMiddle().Text(GetValue("CustomerName")).FontColor(Colors.Black);

                                        table.Cell().RowSpan(3).Height(51).Border(1).BorderColor(Colors.Black).Padding(1).Element(x =>
                                            {
                                                if (customerPhoto != null && customerPhoto.Length > 0)
                                                {
                                                    x.AlignCenter().AlignMiddle().Image(customerPhoto).FitArea();
                                                }
                                                else
                                                {
                                                    x.AlignCenter().AlignMiddle().Text("Customer Photo").FontColor(Colors.Black).FontSize(5);
                                                }
                                            });

                                        table.Cell().RowSpan(3).Height(51).Border(1).BorderColor(Colors.Black).Padding(1).Element(x =>
                                            {
                                                if (customerSign != null && customerSign.Length > 0)
                                                {
                                                    x.AlignCenter().AlignMiddle().Image(customerSign).FitArea();
                                                }
                                                else
                                                {
                                                    x.AlignCenter().AlignMiddle().Text("Customer Sign").FontColor(Colors.Black).FontSize(5);
                                                }
                                            });

                                        table.Cell().MinHeight(17).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(2).AlignMiddle().Text("Emp. Code").Bold().FontColor(Colors.Black);

                                        table.Cell().MinHeight(17).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(2).AlignMiddle().Text(GetValue("EmployeeCode")).FontColor(Colors.Black);

                                        table.Cell().MinHeight(17).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(2).AlignMiddle().Text("Contact No").Bold().FontColor(Colors.Black);

                                        table.Cell().MinHeight(17).Border(1).BorderColor(Colors.Black).PaddingHorizontal(3).PaddingVertical(2).AlignMiddle().Text(GetValue("EmployeeContactNo")).FontColor(Colors.Black);
                                    });
                            });
                    });
                })
                .GeneratePdf(pdfPath);

                // ====================================================
                // VERIFY PDF
                // ====================================================

                if (!System.IO.File.Exists(pdfPath))
                {
                    return Json(new
                    {
                        success = false,
                        message = "PDF file was not created."
                    });
                }

                FileInfo pdfInfo =
                    new FileInfo(pdfPath);

                if (pdfInfo.Length == 0)
                {
                    return Json(new
                    {
                        success = false,
                        message = "PDF file is empty."
                    });
                }

                // ====================================================
                // RETURN URL
                // ====================================================

                string pdfUrl = Url.Action("DownloadPMCReport", "PMC", new { fileName = pdfFileName });

                return Json(new
                {
                    success = true,
                    message = "PMC report generated successfully.",

                    pdfFileName = pdfFileName,
                    pdfUrl = pdfUrl
                });
            }
            catch (Exception ex)
            {
                return Json(new
                {
                    success = false,
                    message = ex.Message,
                    innerException = ex.InnerException?.Message
                });
            }
        }
   
    
    }
}