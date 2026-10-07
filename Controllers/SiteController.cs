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
    public class SiteController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;


        public SiteController(ClientService clientService, IConfiguration configuration)
        {
            _clientService = clientService;
            _configuration = configuration;
        }

        public IActionResult Site()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/Configuration/Site.cshtml");
        }
        public IActionResult SiteAdd()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/Configuration/SiteAdd.cshtml");
        }

        [HttpGet]
        public JsonResult GetListSiteData(string clientName, string status, string multisingle)
        {
            var data = new List<object>();

            if (multisingle == "Multi")
            {
                status = $"'{status}'";
            }

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand("GetListSiteData", con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;
                    cmd.Parameters.AddWithValue("@Client_site", clientName);
                    cmd.Parameters.AddWithValue("@Status", status);
                    cmd.Parameters.AddWithValue("@MultiSingle", multisingle);

                    con.Open();
                    SqlDataReader rdr = cmd.ExecuteReader();
                    while (rdr.Read())
                    {
                        data.Add(new
                        {

                            SrNo = rdr["srNo"].ToString(),
                            ClientName = rdr["clientName"].ToString(),
                            UnderMaintainance = rdr["underMaintainance"].ToString(),
                            SiteName = rdr["siteName"].ToString(),
                            Branch_Code = rdr["branch_Code"].ToString(),
                            Address = rdr["address"].ToString(),
                            TwoWayNumber = rdr["twoWayNumber"].ToString(),
                            State = rdr["state"].ToString(),
                            Zone = rdr["zone"].ToString(),
                            City = rdr["city"].ToString(),
                            TwoWayNumber2 = rdr["twoWayNumber2"].ToString(),
                            ContactName = rdr["contactName"].ToString(),
                            ContactNumber = rdr["contactNumber"].ToString(),
                            DVR_Model = rdr["dvR_Model"].ToString(),
                            DVR_IP = rdr["dvR_IP"].ToString(),
                            DVR_Pass = rdr["dvR_Pass"].ToString(),
                            Panel_ID = rdr["panel_ID"].ToString(),
                            EmailID = rdr["emailID"].ToString(),
                            Pincode = rdr["pincode"].ToString(),
                            PanelType = rdr["panelType"].ToString(),
                            PanelPort = rdr["panelPort"].ToString(),
                            PanelModel = rdr["panelModel"].ToString(),
                            SiteID = rdr["siteID"].ToString(),
                            CRACompany = rdr["craCompany"].ToString(),
                            HKCompany = rdr["hkCompany"].ToString(),
                            ATM1ID = rdr["atM1ID"].ToString(),
                            ATM2ID = rdr["atM2ID"].ToString(),
                            RouterName = rdr["routerName"].ToString(),
                            RouterSrNo = rdr["routerSrNo"].ToString(),
                            DVRSrNo = rdr["dvrSrNo"].ToString(),
                            RouterConnNo = rdr["routerConnNo"].ToString(),
                            SIMName = rdr["simName"].ToString(),
                            SIMICCIDNo = rdr["simiccidNo"].ToString(),
                            Customer_LiveDate = rdr["customer_LiveDate"].ToString(),
                            Remark = rdr["remark"].ToString(),
                            SiteID2 = rdr["siteID2"].ToString(),
                            AccountNumber = rdr["accountNumber"].ToString(),
                            Latitude = rdr["latitude"].ToString(),
                            Longitude = rdr["longitude"].ToString(),
                            Phase = rdr["phase"].ToString()
                        });
                    }
                }
            }

            return Json(data);
        }

        // Load all State
        [HttpGet]
        public JsonResult GetListState()
        {
            var data = new List<object>();

            string query = @"Select StateCode,StateName from MST_State";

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
                                STATECODE = rdr["StateCode"].ToString(),
                                STATENAME = rdr["StateName"].ToString()
                            });
                        }
                    }
                }
            }

            return Json(data);
        }

        // Load all Service Engineer
        [HttpGet]
        public JsonResult GetListServiceEngineer()
        {
            var data = new List<object>();

            string query = @"Select Code, (isnull(FirstName,'') + ' ' + isnull(LastName,'')) Name from MST_USER Where UserType=3 and Is_Active=1";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("ServiceTracker")))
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

        // Load all Panel Type
        [HttpGet]
        public JsonResult GetListPanelType()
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

        // Load all DVR Model
        [HttpGet]
        public JsonResult GetListDVRModel()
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

        // Load all Type
        [HttpGet]
        public JsonResult GetListType()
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

        // Check Branch Code is Unique
        [HttpGet]
        public JsonResult CheckBranchCodeIsUnique(string BranchCode, string ClientValue)
        {
            var data = new List<object>();
            var Header = 0;
            string query = @"select Branch_Code from Panels where CLIENT_ID = @ClientValue and Branch_Code =@BranchCode";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@ClientValue", ClientValue);
                    cmd.Parameters.AddWithValue("@BranchCode", BranchCode);

                    object result = cmd.ExecuteScalar();

                    if (result != null)
                    {
                        Header = 1;
                    }
                }
            }

            return Json(new
            {
                Header = Header
            });
        }


        // Check update Branch Code is Unique
        [HttpGet]
        public JsonResult CheckBranchCodeIsUniqueEdit(string BranchCode, string ClientValue, string id)
        {
            var data = new List<object>();
            var Header = 0;
            string query = @"select Branch_Code from Panels where CLIENT_ID =@ClientValue and Branch_Code =@BranchCode and SrNo <> @id";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@ClientValue", ClientValue);
                    cmd.Parameters.AddWithValue("@BranchCode", BranchCode);
                    cmd.Parameters.AddWithValue("@id", id);

                    object result = cmd.ExecuteScalar();

                    if (result != null)
                    {
                        Header = 1;
                    }
                }
            }

            return Json(new
            {
                Header = Header
            });
        }

        // Check Dvr IP Is Unique
        [HttpGet]
        public JsonResult CheckDvrIPIsUnique(string DvrIP)
        {
            var data = new List<object>();
            var Header = 0;
            string query = @"select DVR_IP from Panels where DVR_IP =@DvrIP";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@DvrIP", DvrIP);

                    object result = cmd.ExecuteScalar();

                    if (result != null)
                    {
                        Header = 1;
                    }
                }
            }

            return Json(new
            {
                Header = Header
            });
        }

        // Check Panel IP Is Unique
        [HttpGet]
        public JsonResult CheckPanelIPIsUnique(string PanelIP)
        {
            var data = new List<object>();
            var Header = 0;
            string query = @"select Panel_IP from Panels where Panel_IP =@PanelIP";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@PanelIP", PanelIP);

                    object result = cmd.ExecuteScalar();

                    if (result != null)
                    {
                        Header = 1;
                    }
                }
            }

            return Json(new
            {
                Header = Header
            });
        }


        // Check update Panel IP Is Unique
        [HttpGet]
        public JsonResult CheckPanelIPIsUniqueEdit(string PanelIP, string id)
        {
            var data = new List<object>();
            var Header = 0;
            string query = @"select Panel_IP from Panels where Panel_IP =@PanelIP and SrNo <> @id";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@PanelIP", PanelIP);
                    cmd.Parameters.AddWithValue("@id", id);

                    object result = cmd.ExecuteScalar();

                    if (result != null)
                    {
                        Header = 1;
                    }
                }
            }

            return Json(new
            {
                Header = Header
            });
        }

        // Check DVR IP PORT Is Unique
        [HttpGet]
        public JsonResult CheckDVRIP_PORT_IsUnique(string DvrIP, string DvrPort)
        {
            var data = new List<object>();
            var Header = 0;
            string query = @"select count(*) as count from( select DVR_IP, DVR_Port,SrNo from Panels Union  select DVR_IP, DVR_Port,SrNo from PanelDVRDetails )tmp where tmp.DVR_IP =@DvrIP and tmp.DVR_Port =@DvrPort";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@DvrIP", DvrIP);
                    cmd.Parameters.AddWithValue("@DvrPort", DvrPort);
                    con.Open();

                    object result = cmd.ExecuteScalar();

                    if (result != null)
                    {
                        Header = 1;
                    }
                }
            }

            return Json(new
            {
                Header = Header
            });
        }

        // Check Update DVR IP PORT Is Unique
        [HttpGet]
        public JsonResult CheckDVRIP_PORT_IsUniqueEdit(string DvrIP, string DvrPort, int id)
        {
            var data = new List<object>();
            var Header = 0;
            string query = @"select count(*) as count from( select DVR_IP, DVR_Port,SrNo  from Panels where SrNo <> @id  Union select DVR_IP, DVR_Port,SrNo from PanelDVRDetails where PanelSrNo <> @id )tmp where tmp.DVR_IP = @DvrIP and tmp.DVR_Port =@DvrPort";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@DvrIP", DvrIP);
                    cmd.Parameters.AddWithValue("@DvrPort", DvrPort);
                    cmd.Parameters.AddWithValue("@id", id);

                    con.Open();

                    object result = cmd.ExecuteScalar();

                    if (result != null)
                    {
                        Header = 1;
                    }
                }
            }

            return Json(new
            {
                Header = Header
            });
        }

        // Check Panel IP Is Unique
        [HttpGet]
        public JsonResult ClientHasPanel(string Client_site)
        {
            var data = new List<object>();

            string query = @"select * from Client_Master where CLIENT_ID=@Client_site";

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
                                HASPANEL = rdr["Has_Panel"].ToString(),
                            });
                        }
                    }
                }
            }
            return Json(data);
        }

        // Edit click form Data
        [HttpGet]
        public JsonResult getloadforupdate(string id)
        {
            var siteData = new List<object>();
            var DVRData = new List<object>();

            string query = @"GetSiteDetails";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    cmd.Parameters.AddWithValue("@id", id);

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        // ============================
                        // TABLE 1 - SITE DETAILS
                        // ============================
                        while (rdr.Read())
                        {
                            siteData.Add(new
                            {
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
                                CLIENTSITE = rdr["Client_Site"].ToString(),
                                CLIENTID = rdr["Client_ID"].ToString(),
                                UNDERMAINTAINANCE = rdr["UnderMaintainance"].ToString(),
                                TWOWAYNUMBER = rdr["TwoWayNumber"].ToString(),
                                POLICENO = rdr["PoliceNo"].ToString(),
                                FIREBRIGADENO = rdr["FireBrigadeNo"].ToString(),
                                ALTERNATEDVRIP = rdr["Alternate_DVRIP"].ToString(),
                                ALTERNATEPANELIP = rdr["Alternate_Panel_IP"].ToString(),
                                AMBULANCENO = rdr["AmbulanceNo"].ToString(),
                                EMAILID = rdr["EmailID"].ToString(),
                                TWOWAYNUMBER2 = rdr["TwoWayNumber2"].ToString(),
                                CITY = rdr["city"].ToString(),
                                PANELIP = rdr["Panel_IP"].ToString(),
                                PROJECTNAME = rdr["ProjectName"].ToString(),
                                CLIENTCIRCLE = rdr["ClientCircle"].ToString(),
                                PINCODE = rdr["Pincode"].ToString(),
                                PANELMANUFACTURERID = rdr["PanelManufacturerID"].ToString(),
                                PANELMANUFACTURE = rdr["PanelManufacturer"].ToString(),
                                PANELMODEL = rdr["PanelModel"].ToString(),
                                PANELCURRENTVERSION = rdr["PanelCurrentVersion"].ToString(),
                                SITEID = rdr["SiteID"].ToString(),
                                MDNNUMBER = rdr["MDNNumber"].ToString(),
                                ATM1ID = rdr["ATM1ID"].ToString(),
                                ATM2ID = rdr["ATM2ID"].ToString(),
                                ATM3ID = rdr["ATM3ID"].ToString(),
                                ATM4ID = rdr["ATM4ID"].ToString(),
                                ATM5ID = rdr["ATM5ID"].ToString(),
                                NAMCRACOMAPNYE = rdr["CRACompany"].ToString(),
                                MSPCOMPANY = rdr["MSPCompany"].ToString(),
                                HKCOMPANY = rdr["HKCompany"].ToString(),
                                INSTALLATIONVENDOR = rdr["InstallationVendor"].ToString(),
                                PROJECTCOORDINATOR = rdr["ProjectCoordinator"].ToString(),
                                PROJECTLEAD = rdr["ProjectLead"].ToString(),
                                PROJECTMANAGER = rdr["ProjectManager"].ToString(),
                                VISELTERRITORYNAME = rdr["ViselTerritoryName"].ToString(),
                                TERRITORYMANAGERNAME = rdr["TerritoryManagerName"].ToString(),
                                ANTENNA = rdr["Antenna"].ToString(),
                                SUBSCRIPTION = rdr["Subscription"].ToString(),
                                TYPEATMBRANCH = rdr["TypeATMBRANCH"].ToString(),
                                ALARMTEMPLATE = rdr["AlarmTemplate"].ToString(),
                                PANELTYPE = rdr["PanelType"].ToString(),
                                PANELPORT = rdr["PanelPort"].ToString(),
                                DIGITALCH1 = rdr["Digital_CH1"].ToString(),
                                REMARK = rdr["Remark"].ToString(),
                                CUSTOMERLIVEDATE = rdr["Customer_LiveDate"].ToString(),
                                SITEID2 = rdr["SiteID2"].ToString(),
                                SERVICEENGINEERID = rdr["ServiceEngineerID"].ToString()
                            });
                        }

                        // ============================
                        // MOVE TO TABLE 2
                        // ============================
                        if (rdr.NextResult())
                        {
                            while (rdr.Read())
                            {
                                DVRData.Add(new
                                {
                                    SRNO = rdr["SrNo"].ToString(),
                                    PANELSRNO = rdr["PanelSrNo"].ToString(),
                                    DVRNAME = rdr["DVR_Name"].ToString(),
                                    DVRMODEL = rdr["DVR_Model"].ToString(),
                                    DVRIP = rdr["DVR_IP"].ToString(),
                                    DVRPORT = rdr["DVR_Port"].ToString(),
                                    USERNAME = rdr["UserName"].ToString(),
                                    PASSWORD = rdr["Password"].ToString(),
                                    NOOFCAMERA = rdr["NoOfCamera"].ToString(),
                                    SELECTEDCAMERAS = rdr["Selected_Cameras"].ToString(),
                                    ALTERNATEDVRIP = rdr["Alternate_DVRIP"].ToString(),
                                    DIGITALCH = rdr["Digital_CH"].ToString(),
                                    LIVECAMERAS = rdr["Live_Cameras"].ToString(),
                                    HTTPPORT = rdr["HTTPPort"].ToString(),
                                    RTSPPORT = rdr["RTSPPORT"].ToString()
                                });
                            }
                        }
                    }
                }
            }

            // ============================
            // RETURN BOTH TABLES
            // ============================
            return Json(new
            {
                siteDetails = siteData,
                dvrDetails = DVRData
            });
        }

        [HttpPost]
        public IActionResult InsertPanel([FromBody] JsonElement data)
        {
            try
            {
                // =========================================================
                // HEADER OBJECT
                // =========================================================
                JsonElement header = data.GetProperty("Panels");

                // =========================================================
                // DETAIL ARRAY
                // =========================================================
                JsonElement details = data.GetProperty("DVRDetails");

                // =========================================================
                // READ PROJECT VALUES
                // =========================================================
                string projectCoordinator = "";
                if (header.TryGetProperty("ProjectCoordinator", out JsonElement pc))
                {
                    projectCoordinator = pc.GetString() ?? "";
                }
                string projectLead = "";
                if (header.TryGetProperty("ProjectLead", out JsonElement pl))
                {
                    projectLead = pl.GetString() ?? "";
                }
                string projectManager = "";
                if (header.TryGetProperty("ProjectManager", out JsonElement pm))
                {
                    projectManager = pm.GetString() ?? "";
                }
                // =========================================================
                // DEBUG
                // =========================================================
                Console.WriteLine("ProjectCoordinator = " + projectCoordinator);
                Console.WriteLine("ProjectLead = " + projectLead);
                Console.WriteLine("ProjectManager = " + projectManager);

                // =========================================================
                // CREATE TVP DATATABLE
                // =========================================================
                DataTable dtDVRDetails = new DataTable();
                dtDVRDetails.Columns.Add("DVR_IP", typeof(string));
                dtDVRDetails.Columns.Add("DVR_Port", typeof(string));
                dtDVRDetails.Columns.Add("UserName", typeof(string));
                dtDVRDetails.Columns.Add("Password", typeof(string));
                dtDVRDetails.Columns.Add("DVR_Model", typeof(string));
                dtDVRDetails.Columns.Add("DVR_Name", typeof(string));
                dtDVRDetails.Columns.Add("NoOfCamera", typeof(int));
                dtDVRDetails.Columns.Add("Selected_Cameras", typeof(string));
                dtDVRDetails.Columns.Add("Alternate_DVRIP", typeof(string));
                dtDVRDetails.Columns.Add("Digital_CH", typeof(int));
                dtDVRDetails.Columns.Add("Live_Cameras", typeof(string));

                // =========================================================
                // DETAILS → DATATABLE
                // =========================================================
                foreach (JsonElement dvr in details.EnumerateArray())
                {
                    DataRow row = dtDVRDetails.NewRow();
                    row["DVR_IP"] = dvr.GetProperty("DVR_IP").GetString() ?? "";
                    row["DVR_Port"] = dvr.GetProperty("DVR_Port").GetString() ?? "";
                    row["UserName"] = dvr.GetProperty("UserName").GetString() ?? "";
                    row["Password"] = dvr.GetProperty("Password").GetString() ?? "";
                    row["DVR_Model"] = dvr.GetProperty("DVR_Model").GetString() ?? "";
                    row["DVR_Name"] = dvr.GetProperty("DVR_Name").GetString() ?? "";
                    row["NoOfCamera"] = dvr.GetProperty("NoOfCamera").GetInt32();
                    row["Selected_Cameras"] = dvr.GetProperty("Selected_Cameras").GetString() ?? "";
                    row["Alternate_DVRIP"] = dvr.GetProperty("Alternate_DVRIP").GetString() ?? "";
                    row["Digital_CH"] = dvr.GetProperty("Digital_CH").GetInt32();
                    row["Live_Cameras"] = dvr.GetProperty("Live_Cameras").GetString() ?? "";
                    dtDVRDetails.Rows.Add(row);
                }

                // =========================================================
                // SQL CONNECTION
                // =========================================================
                using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
                {
                    using (SqlCommand cmd = new SqlCommand("dbo.InsertPanel", con))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;

                        // =================================================
                        // HEADER PARAMETERS
                        // =================================================
                        cmd.Parameters.AddWithValue("@sitename", header.GetProperty("sitename").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@txtBranchCode", header.GetProperty("BranchCode").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@txtDvrIP", header.GetProperty("DvrIP").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@ddldvrmodel", header.GetProperty("ddldvrmodel").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@txtdvrport", header.GetProperty("DvrPort").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@username", header.GetProperty("username").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@password", header.GetProperty("password").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@panelip", header.GetProperty("panelip").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@txtPanelID", header.GetProperty("PanelID").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@txtaddress", header.GetProperty("address").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@ddlstate", header.GetProperty("ddlstate").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@ddldvr", header.GetProperty("ddldvr").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@txtZone", header.GetProperty("Zone").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@txtActivechannels", header.GetProperty("Activechannels").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@txtContactName", header.GetProperty("ContactName").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@txtContactNo", header.GetProperty("ContactNo").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@txtDoorCamera1", header.GetProperty("DoorCamera1").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@txtLatitudeNo", header.GetProperty("LatitudeNo").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@txtLongitudeNo", header.GetProperty("LongitudeNo").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@strval", header.GetProperty("str").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@clientside", header.GetProperty("clientside").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@clientid", header.GetProperty("clientid").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@stateid", header.GetProperty("stateid").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@str", header.GetProperty("str").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@undermaintaince", header.GetProperty("undermaintaince").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@twowaynumber", header.GetProperty("twowaynumber").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@altdvr", header.GetProperty("altdvr").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@altpanel", header.GetProperty("altpanel").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@PoliceNo", header.GetProperty("PoliceNo").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@FireBrigadeNo", header.GetProperty("FireBrigadeNo").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@AmbulanceNo", header.GetProperty("AmbulanceNo").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@EmailID", header.GetProperty("EmailID").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@city", header.GetProperty("city").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@TwoWayNumber2", header.GetProperty("twowaynumber2").GetString() ?? "");

                        // =================================================
                        // PROJECT
                        // =================================================
                        cmd.Parameters.AddWithValue("@ProjectName", header.GetProperty("ProjectName").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@ClientCircle", header.GetProperty("ClientCircle").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@Pincode", header.GetProperty("Pincode").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@PanelType", header.GetProperty("PanelType").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@PanelPort", header.GetProperty("PanelPort").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@PanelManufacturerID", header.GetProperty("PanelManufacturerID").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@PanelModel", header.GetProperty("PanelModel").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@PanelCurrentVersion", header.GetProperty("PanelCurrentVersion").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@SiteID", header.GetProperty("SiteID").GetString() ?? "");

                        // =================================================
                        // PROJECT COORDINATOR / LEAD / MANAGER
                        // =================================================
                        cmd.Parameters.AddWithValue("@ProjectCoordinator", projectCoordinator);
                        cmd.Parameters.AddWithValue("@ProjectLead", projectLead);
                        cmd.Parameters.AddWithValue("@ProjectManager", projectManager);

                        // =================================================
                        // ATM
                        // =================================================
                        cmd.Parameters.AddWithValue("@MDNNumber", header.GetProperty("MDNNumber").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@ATM1ID", header.GetProperty("ATM1ID").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@ATM2ID", header.GetProperty("ATM2ID").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@ATM3ID", header.GetProperty("ATM3ID").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@ATM4ID", header.GetProperty("ATM4ID").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@ATM5ID", header.GetProperty("ATM5ID").GetString() ?? "");

                        // =================================================
                        // COMPANY
                        // =================================================
                        cmd.Parameters.AddWithValue("@CRACompany", header.GetProperty("CRACompany").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@MSPCompany", header.GetProperty("MSPCompany").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@HKCompany", header.GetProperty("HKCompany").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@InstallationVendor", header.GetProperty("InstallationVendor").GetString() ?? "");

                        // =================================================
                        // OTHER PROJECT DETAILS
                        // =================================================
                        cmd.Parameters.AddWithValue("@ViselTerritoryName", header.GetProperty("ViselTerritoryName").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@TerritoryManagerName", header.GetProperty("TerritoryManagerName").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@Antenna", header.GetProperty("Antenna").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@Subscription", header.GetProperty("Subscription").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@TypeATMBranch", header.GetProperty("TypeATMBRANCH").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@AlarmTemplate", header.GetProperty("AlarmTemplate").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@DigitalCh", header.GetProperty("DigitalCh").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@Remark", header.GetProperty("Remark").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@CustomerLiveDate", header.GetProperty("CustomerLiveDate").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@SiteID2", header.GetProperty("SiteID2").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@ServiceEngineerID", header.GetProperty("ServiceEngineerID").GetString() ?? "");

                        // =================================================
                        // TVP
                        // =================================================
                        SqlParameter tvp = cmd.Parameters.Add("@DVRDetails", SqlDbType.Structured);
                        tvp.TypeName = "dbo.PanelDVRDetailsType";
                        tvp.Value = dtDVRDetails;

                        // =================================================
                        // EXECUTE
                        // =================================================
                        con.Open();
                        using (SqlDataReader reader = cmd.ExecuteReader())
                        {
                            if (reader.Read())
                            {
                                return Json(new
                                {
                                    success = Convert.ToInt32(reader["Success"]),
                                    panelSrNo = Convert.ToInt32(reader["PanelSrNo"]),
                                    message = reader["Message"].ToString()
                                });
                            }
                        }
                    }
                }

                // =========================================================
                // NO DATABASE RESPONSE
                // =========================================================
                return Json(new
                {
                    success = 0,
                    message = "No response from database."
                });
            }
            catch (Exception ex)
            {
                // =========================================================
                // ERROR
                // =========================================================
                return Json(new
                {
                    success = 0,
                    message = ex.Message
                });
            }
        }

        [HttpPost]
        public IActionResult UpdatePanel([FromBody] JsonElement data)
        {
            try
            {
                // =========================================================
                // HEADER OBJECT
                // =========================================================
                JsonElement header = data.GetProperty("Panels");

                // =========================================================
                // DETAIL ARRAY
                // =========================================================
                JsonElement details = data.GetProperty("DVRDetails");

                // =========================================================
                // PROJECT COORDINATOR / LEAD / MANAGER
                // =========================================================
                string projectCoordinator = "";
                string projectLead = "";
                string projectManager = "";

                if (header.TryGetProperty("ProjectCoordinator", out JsonElement pc))
                {
                    projectCoordinator = pc.ValueKind == JsonValueKind.Null ? "" : pc.GetString() ?? "";
                }

                if (header.TryGetProperty("ProjectLead", out JsonElement pl))
                {
                    projectLead = pl.ValueKind == JsonValueKind.Null ? "" : pl.GetString() ?? "";
                }

                if (header.TryGetProperty("ProjectManager", out JsonElement pm))
                {
                    projectManager = pm.ValueKind == JsonValueKind.Null ? "" : pm.GetString() ?? "";
                }

                // =========================================================
                // DEBUG
                // =========================================================
                Console.WriteLine("ProjectCoordinator = [" + projectCoordinator + "]");
                Console.WriteLine("ProjectLead = [" + projectLead + "]");
                Console.WriteLine("ProjectManager = [" + projectManager + "]");

                // =========================================================
                // CREATE TVP DATATABLE
                // =========================================================
                DataTable dtDVRDetails = new DataTable();
                dtDVRDetails.Columns.Add("DVR_IP", typeof(string));
                dtDVRDetails.Columns.Add("DVR_Port", typeof(string));
                dtDVRDetails.Columns.Add("UserName", typeof(string));
                dtDVRDetails.Columns.Add("Password", typeof(string));
                dtDVRDetails.Columns.Add("DVR_Model", typeof(string));
                dtDVRDetails.Columns.Add("DVR_Name", typeof(string));
                dtDVRDetails.Columns.Add("NoOfCamera", typeof(int));
                dtDVRDetails.Columns.Add("Selected_Cameras", typeof(string));
                dtDVRDetails.Columns.Add("Alternate_DVRIP", typeof(string));
                dtDVRDetails.Columns.Add("Digital_CH", typeof(int));
                dtDVRDetails.Columns.Add("Live_Cameras", typeof(string));

                // =========================================================
                // DETAILS → DATATABLE
                // =========================================================
                foreach (JsonElement dvr in details.EnumerateArray())
                {
                    DataRow row = dtDVRDetails.NewRow();

                    row["DVR_IP"] = dvr.GetProperty("DVR_IP").GetString() ?? "";
                    row["DVR_Port"] = dvr.GetProperty("DVR_Port").GetString() ?? "";
                    row["UserName"] = dvr.GetProperty("UserName").GetString() ?? "";
                    row["Password"] = dvr.GetProperty("Password").GetString() ?? "";
                    row["DVR_Model"] = dvr.GetProperty("DVR_Model").GetString() ?? "";
                    row["DVR_Name"] = dvr.GetProperty("DVR_Name").GetString() ?? "";
                    row["NoOfCamera"] = dvr.GetProperty("NoOfCamera").GetInt32();
                    row["Selected_Cameras"] = dvr.GetProperty("Selected_Cameras").GetString() ?? "";
                    row["Alternate_DVRIP"] = dvr.GetProperty("Alternate_DVRIP").GetString() ?? "";
                    row["Digital_CH"] = dvr.GetProperty("Digital_CH").GetInt32();
                    row["Live_Cameras"] = dvr.GetProperty("Live_Cameras").GetString() ?? "";
                    dtDVRDetails.Rows.Add(row);
                }

                // =========================================================
                // SQL CONNECTION
                // =========================================================
                using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
                {
                    using (SqlCommand cmd = new SqlCommand("dbo.UpdatePanel", con))
                    {
                        cmd.CommandType = CommandType.StoredProcedure;

                        // =================================================
                        // PANEL ID
                        // =================================================
                        cmd.Parameters.AddWithValue("@id", header.GetProperty("id").GetInt32());

                        // =================================================
                        // HEADER PARAMETERS
                        // =================================================
                        cmd.Parameters.AddWithValue("@sitename", header.GetProperty("sitename").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@txtBranchCode", header.GetProperty("BranchCode").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@txtDvrIP", header.GetProperty("DvrIP").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@ddldvrmodel", header.GetProperty("ddldvrmodel").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@txtdvrport", header.GetProperty("DvrPort").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@username", header.GetProperty("username").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@password", header.GetProperty("password").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@panelip", header.GetProperty("panelip").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@txtPanelID", header.GetProperty("PanelID").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@txtaddress", header.GetProperty("address").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@ddlstate", header.GetProperty("ddlstate").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@ddldvr", header.GetProperty("ddldvr").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@txtZone", header.GetProperty("Zone").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@txtActivechannels", header.GetProperty("Activechannels").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@txtContactName", header.GetProperty("ContactName").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@txtContactNo", header.GetProperty("ContactNo").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@txtDoorCamera1", header.GetProperty("DoorCamera1").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@txtLatitudeNo", header.GetProperty("LatitudeNo").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@txtLongitudeNo", header.GetProperty("LongitudeNo").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@strval", header.GetProperty("str").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@clientside", header.GetProperty("clientside").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@clientid", header.GetProperty("clientid").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@stateid", header.GetProperty("stateid").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@str", header.GetProperty("str").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@undermaintaince", header.GetProperty("undermaintaince").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@twowaynumber", header.GetProperty("twowaynumber").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@altdvr", header.GetProperty("altdvr").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@altpanel", header.GetProperty("altpanel").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@PoliceNo", header.GetProperty("PoliceNo").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@FireBrigadeNo", header.GetProperty("FireBrigadeNo").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@AmbulanceNo", header.GetProperty("AmbulanceNo").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@EmailID", header.GetProperty("EmailID").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@city", header.GetProperty("city").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@TwoWayNumber2", header.GetProperty("twowaynumber2").GetString() ?? "");

                        // =================================================
                        // PROJECT
                        // =================================================
                        cmd.Parameters.AddWithValue("@ProjectName", header.GetProperty("ProjectName").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@ClientCircle", header.GetProperty("ClientCircle").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@Pincode", header.GetProperty("Pincode").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@PanelType", header.GetProperty("PanelType").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@PanelPort", header.GetProperty("PanelPort").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@PanelManufacturerID", header.GetProperty("PanelManufacturerID").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@PanelModel", header.GetProperty("PanelModel").GetString() ?? ""); cmd.Parameters.AddWithValue("@PanelCurrentVersion", header.GetProperty("PanelCurrentVersion").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@SiteID", header.GetProperty("SiteID").GetString() ?? "");

                        // =================================================
                        // PROJECT COORDINATOR / LEAD / MANAGER
                        // =================================================
                        cmd.Parameters.AddWithValue("@ProjectCoordinator", projectCoordinator);
                        cmd.Parameters.AddWithValue("@ProjectLead", projectLead);
                        cmd.Parameters.AddWithValue("@ProjectManager", projectManager);

                        // =================================================
                        // ATM
                        // =================================================
                        cmd.Parameters.AddWithValue("@MDNNumber", header.GetProperty("MDNNumber").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@ATM1ID", header.GetProperty("ATM1ID").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@ATM2ID", header.GetProperty("ATM2ID").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@ATM3ID", header.GetProperty("ATM3ID").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@ATM4ID", header.GetProperty("ATM4ID").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@ATM5ID", header.GetProperty("ATM5ID").GetString() ?? "");

                        // =================================================
                        // COMPANY
                        // =================================================
                        cmd.Parameters.AddWithValue("@CRACompany", header.GetProperty("CRACompany").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@MSPCompany", header.GetProperty("MSPCompany").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@HKCompany", header.GetProperty("HKCompany").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@InstallationVendor", header.GetProperty("InstallationVendor").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@ViselTerritoryName", header.GetProperty("ViselTerritoryName").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@TerritoryManagerName", header.GetProperty("TerritoryManagerName").GetString() ?? "");

                        // =================================================
                        // OTHER
                        // =================================================
                        cmd.Parameters.AddWithValue("@Antenna", header.GetProperty("Antenna").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@Subscription", header.GetProperty("Subscription").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@TypeATMBranch", header.GetProperty("TypeATMBRANCH").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@AlarmTemplate", header.GetProperty("AlarmTemplate").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@DigitalCh", header.GetProperty("DigitalCh").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@Remark", header.GetProperty("Remark").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@CustomerLiveDate", header.GetProperty("CustomerLiveDate").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@SiteID2", header.GetProperty("SiteID2").GetString() ?? "");
                        cmd.Parameters.AddWithValue("@ServiceEngineerID", header.GetProperty("ServiceEngineerID").GetString() ?? "");

                        // =================================================
                        // TVP
                        // =================================================
                        SqlParameter tvp = cmd.Parameters.Add("@DVRDetails", SqlDbType.Structured);
                        tvp.TypeName = "dbo.PanelDVRDetailsType";
                        tvp.Value = dtDVRDetails;

                        // =================================================
                        // EXECUTE
                        // =================================================
                        con.Open();
                        using (SqlDataReader reader = cmd.ExecuteReader())
                        {
                            if (reader.Read())
                            {
                                return Json(new
                                {
                                    success = Convert.ToInt32(reader["Success"]),
                                    panelSrNo =
                                        Convert.ToInt32(reader["PanelSrNo"]),
                                    message = reader["Message"].ToString()
                                });
                            }
                        }
                    }
                }

                // =========================================================
                // NO RESPONSE
                // =========================================================
                return Json(new
                {
                    success = 0,
                    message = "No response from database."
                });
            }
            catch (Exception ex)
            {
                return Json(new
                {
                    success = 0,
                    message = ex.Message
                });
            }
        }
    }
}

