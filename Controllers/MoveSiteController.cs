using ICMS.Models;
using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using System.Data;
using System.Data.SqlClient;
using System.Reflection.PortableExecutable;
using System.Text.Json;
using static System.Runtime.InteropServices.JavaScript.JSType;

namespace ICMS.Controllers
{
    public class MoveSiteController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;

        public MoveSiteController(ClientService clientService, IConfiguration configuration)
        {
            _clientService = clientService;
            _configuration = configuration;
        }

        public IActionResult MoveSite()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/Configuration/MoveSite.cshtml");
        }


        // Code Page Routing
        public IActionResult MoveSiteMove()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/Configuration/MoveSiteMove.cshtml");
        }

        [HttpGet]
        public JsonResult GetMoveListSiteData(string clientName, string status)
        {
            var data = new List<object>();

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand("GetPanels", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@ClientID", clientName);
                    cmd.Parameters.AddWithValue("@UnderMaintainance", status);

                    con.Open();
                    SqlDataReader rdr = cmd.ExecuteReader();
                    while (rdr.Read())
                    {
                        data.Add(new
                        {
                            CLIENTNAME = rdr["ClientName"].ToString(),
                            SRNO = rdr["SrNo"].ToString(),
                            SITENAME = rdr["SiteName"].ToString(),
                            BRANCHCODE = rdr["Branch_Code"].ToString(),
                            ADDRESS = rdr["Address"].ToString(),
                            DVRIP = rdr["DVR_IP"].ToString(),
                            ZONE = rdr["Zone"].ToString(),
                            DVRPORT = rdr["DVR_PORT"].ToString(),
                            DVRMODEL = rdr["DVR_Model"].ToString(),
                            DVRUSER = rdr["DVR_User"].ToString(),
                            DVRPASS = rdr["DVR_Pass"].ToString(),
                            CONTACTNAME = rdr["ContactName"].ToString(),
                            CONTACTNUMBER = rdr["ContactNumber"].ToString(),
                            LATITUDE = rdr["Latitude"].ToString(),
                            LONGITUDE = rdr["Longitude"].ToString(),
                            PANELID = rdr["Panel_ID"].ToString(),
                            NOOFCAMERA = rdr["NoofCamera"].ToString(),
                            ACTIVECAMERAS = rdr["ActiveCameras"].ToString(),
                            DOORFACINGCAMERA = rdr["Door_Facing_Camera"].ToString(),
                            STATE = rdr["State"].ToString(),
                            STATEID = rdr["StateID"].ToString(),
                            SELECTEDCAMERAS = rdr["Selected_Cameras"].ToString(),
                            LIVECAMERAS = rdr["LiveCameras"].ToString(),
                            TWOWAYNUMBER = rdr["TwoWayNumber"].ToString(),
                            TWOWAYNUMBER2 = rdr["TwoWayNumber2"].ToString(),
                            CITY = rdr["City"].ToString(),
                            EMAILID = rdr["EmailID"].ToString(),
                            PINCODE = rdr["Pincode"].ToString(),
                            PANELTYPE = rdr["PanelType"].ToString(),
                            PANELPORT = rdr["PanelPort"].ToString(),
                            PANELMODEL = rdr["PanelModel"].ToString(),
                            SITEID = rdr["SiteID"].ToString(),
                            CRACOMPANY = rdr["CRACompany"].ToString(),
                            HKCOMPANY = rdr["HKCompany"].ToString(),
                            ATM1ID = rdr["ATM1ID"].ToString(),
                            ATM2ID = rdr["ATM2ID"].ToString(),
                            ROUTERNAME = rdr["RouterName"].ToString(),
                            ROUTERSRNO = rdr["RouterSrNo"].ToString(),
                            DVRSRNO = rdr["DVRSrNo"].ToString(),
                            ROUTERCONNNO = rdr["RouterConnNo"].ToString(),
                            SIMNAME = rdr["SIMName"].ToString(),
                            SIMICCIDNO = rdr["SIMICCIDNo"].ToString(),
                            CUSTOMERLIVEDATE = rdr["Customer_LiveDate"].ToString()

                        });
                    }
                }
            }

            return Json(data);
        }

        // Load all ADComment Data
        [HttpGet]
        public JsonResult getloadforupdate(string SrNo)
        {
            var data = new List<object>();

            string query = @"Select [SrNo],[SiteName],[Branch_Code],[Address],[DVR_IP],Panels.[Zone],[DVR_PORT],[DVR_Model],[DVR_User],[DVR_Pass],[Contact Name]as ContactName ,[Contact Number]as ContactNumber,[Latitude],[Longitude],[Panel_ID],[NoofCamera],[ActiveCameras],[Door_Facing_Camera],[State],[StateID],[Selected_Cameras],[LiveCameras],[Client_Site],[Client_ID],[UnderMaintainance],[TwoWayNumber],[PoliceNo],[FireBrigadeNo],[Alternate_DVRIP],[Alternate_Panel_IP],[AmbulanceNo],[EmailID],[TwoWayNumber2],[city],Panel_IP, ProjectName ,[Client Circle] as ClientCircle,Pincode ,[Panel Manufacturer ID] as PanelManufacturerID, [Panel Manufacturer] as PanelManufacturer,[Panel Model] as PanelModel,[Panel Current Version] as PanelCurrentVersion,[Site ID] as SiteID ,[MDN Number] as MDNNumber,[ATM 1 ID] as ATM1ID,[ATM 2 ID] as ATM2ID,[ATM 3 ID] as ATM3ID,[ATM 4 ID] as ATM4ID,[ATM 5 ID] as ATM5ID,[CRA Company] as CRACompany,[MSP Company] as MSPCompany,[HK Company] as HKCompany,[Installation Vendor] as InstallationVendor,[Project Co-ordinator] as ProjectCoordinator, [Project Lead] as ProjectLead,[Project Manager] as ProjectManager,[Visel Territory Name] as ViselTerritoryName,[Territory Manager Name] as TerritoryManagerName, Antenna,Subscription ,TypeATMBRANCH,AlarmTemplate,PanelType as PanelType, Panel_Port as  PanelPort ,IsNull(Digital_CH,0) as Digital_CH1 ,  Remark,(convert(nvarchar(10),Customer_LiveDate,103)) Customer_LiveDate,SiteID2,ServiceEngineerID from Panels INNER JOIN MST_State ON Panels.StateID=MST_State.StateCode Where SrNo = @SrNo";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@SrNo", SrNo);

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                SRNO = rdr["SrNo"].ToString(),
                                SITENAME = rdr["SiteName"].ToString(),
                                BRANCHCODE = rdr["Branch_Code"].ToString(),
                                ADDRESS = rdr["Address"].ToString(),
                                TWOWAYNUMBER = rdr["TwoWayNumber"].ToString(),
                                STATE = rdr["State"].ToString(),
                                STATEID = rdr["StateID"].ToString(),
                                ZONE = rdr["Zone"].ToString(),
                                CITY = rdr["city"].ToString(),
                                TWOWAYNUMBER2 = rdr["TwoWayNumber2"].ToString(),
                                DVRMODEL = rdr["DVR_Model"].ToString(),
                                DVRIP = rdr["DVR_IP"].ToString(),
                                DVRPORT = rdr["DVR_PORT"].ToString(),
                                NOOFCAMERA = rdr["NoofCamera"].ToString(),
                                DVRUSER = rdr["DVR_User"].ToString(),
                                DVRPASS = rdr["DVR_Pass"].ToString(),
                                PANELID = rdr["Panel_ID"].ToString(),
                                PANELIP = rdr["Panel_IP"].ToString(),
                                REMARK = rdr["Remark"].ToString(),
                                CLIENTSITE = rdr["Client_Site"].ToString(),
                                CLIENTID = rdr["Client_ID"].ToString(),
                                UNDERMAINTAINANCE = rdr["UnderMaintainance"].ToString()

                            });
                        }
                    }
                }
            }
            return Json(data);
        }

        // Save and Update MoveSite
        [HttpPost]
        public IActionResult AddEditMoveSite(string PanelSrNo, string Old_Status, string New_Status, string Remark)
        {
            string data = "0";
            try
            {
                using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
                {
                    con.Open();

                    // ==========================================
                    // 1. Update Panels
                    // ==========================================

                    string updateQuery = @"UPDATE Panels SET UnderMaintainance = @undermaintaince WHERE SrNo = @PanelSrNo";

                    using (SqlCommand cmd = new SqlCommand(updateQuery, con))
                    {
                        cmd.Parameters.AddWithValue("@undermaintaince", New_Status);
                        cmd.Parameters.AddWithValue("@PanelSrNo", PanelSrNo);

                        int i = cmd.ExecuteNonQuery();

                        // ==========================================
                        // 2. Insert Move Trail
                        // ==========================================
                        if (i > 0)
                        {
                            string insertQuery = @"INSERT INTO TRN_MOVE_TRAIL( [Tran_Date],[PanelSrNo],[Old_Status],[New_Status],[Remark])OUTPUT INSERTED.SrNo VALUES (GETDATE(),@PanelSrNo,@Old_Status,@New_Status,@Remark)";

                            using (SqlCommand cmd1 = new SqlCommand(insertQuery, con))
                            {
                                cmd1.Parameters.AddWithValue("@PanelSrNo", PanelSrNo);
                                cmd1.Parameters.AddWithValue("@Old_Status", Old_Status);
                                cmd1.Parameters.AddWithValue("@New_Status", New_Status);
                                cmd1.Parameters.AddWithValue("@Remark", string.IsNullOrWhiteSpace(Remark) ? DBNull.Value : Remark);

                                object result = cmd1.ExecuteScalar();

                                if (result != null)
                                {
                                    data = "Data Update Success.";
                                }
                            }
                        }
                        else
                        {
                            data = "No record was updated.";
                        }
                    }
                }

                return Ok(new
                {
                    success = true,
                    message = data
                });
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
