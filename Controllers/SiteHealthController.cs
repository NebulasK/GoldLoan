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
    public class SiteHealthController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;
        public SiteHealthController(ClientService clientService, IConfiguration configuration)
        {
            _clientService = clientService;
            _configuration = configuration;
        }

        public IActionResult SiteHealth()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/views/SiteHealth.cshtml");
        }

        [HttpGet]
        public JsonResult getStatusClient_site_MultiDVR(string Client_site)
        {
            string conStr = _configuration.GetConnectionString("HealthConnection");

            using (SqlConnection con = new SqlConnection(conStr))
            using (SqlCommand cmd = new SqlCommand("GetLoadDVRStatusClient_siteN_MultiDVR", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@Client_site", Client_site);

                con.Open();

                var result = cmd.ExecuteScalar()?.ToString();

                return Json(result);
            }
        }

        [HttpGet]
        public JsonResult GetTotalSiteCount(string Client_site)
        {
            var data = new List<object>();

            string query = " ";

            if (Client_site == "All")
            {
                query = @"select count(*) as cnt from Panels  where UnderMaintainance='Live' and IsNull(Deleted,0) = 0";
            }
            else if (Client_site == "Nuvama")
            {
                query = @"select count(*) as cnt from Panels  where UnderMaintainance='Live' and IsNull(Deleted,0) = 0 and Client_Site =@Client_site and DVR_Available = 1";
            }
            else
            {
                query = @"select count(*) as cnt from Panels  where UnderMaintainance='Live' and IsNull(Deleted,0) = 0 and Client_Site =@Client_site ";
            }

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@Client_site", Client_site);

                    con.Open();

                    var result = cmd.ExecuteScalar()?.ToString();

                    return Json(result);
                }

            }
        }

        [HttpGet]
        public JsonResult LoadDvrDataClient_site_MultiDVR(string Client_site)
        {
            var data = new List<object>();

            string query = @"Select Row_Number() Over (order by Panels.SiteName)As SrNo1, dvrSites.Current_DVRIP, PanelDVRDetails.DVR_IP as DVRIP,Panels.Branch_Code,Panels.Zone,(case when isnull(hddstatus1,'N/A') = 'N/A' then DVRSites.HDDStatus2 else DVRSites.HDDStatus1 end) HDDStatus1,dvrSites.Panel_Status,DVrSites.DVRStatus,(convert(nvarchar(10),LastUpdate,103) + ' ' + convert(nvarchar(10),LastUpdate,108)) as LastUpdate1 , (convert(nvarchar(10),Last_Panel_Success,103) + ' ' + convert(nvarchar(10),Last_Panel_Success,108)) as Last_Panel_Success1 , (convert(nvarchar(10),Last_Login_Sucess,103) + ' ' + convert(nvarchar(10),Last_Login_Sucess,108)) as Last_Login_Sucess1,StateName,PanelDVRDetails.Alternate_DVRIP as Alternate_DVRIP_1,Panels.SiteName as Location ,PanelDVRDetails.DVR_Name, PanelDVRDetails.DVR_Port  from (SELECT * FROM DVRSITES WHERE PanelSrNo in (select SrNo from Panels where   RTRIM (LTRIM (Upper(Client_site))) like @Client_site   and isNull(Deleted,0)=0 and Upper(Panels.UnderMaintainance) = 'LIVE')) DVRSites left outer join Panels on DVRSites.PanelSrNo = Panels.SrNo left outer join mst_State on mst_State.StateCode = Panels.StateID left outer join PanelDVRDetails on DVRSites.DVRIP = PanelDVRDetails.DVR_IP and DVRSites.DVRPORT = PanelDVRDetails.DVR_Port and PanelDVRDetails.PanelSrNo = Panels.SrNo  where   DVRSites.DVRStatus='DVR LOGIN SUCCESSFULL'  and isNull(DVRSites.Deleted,0)=0  and PanelDVRDetails.DVR_IP is not null  order by DVRSites.PanelSrNo ";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("HealthConnection")))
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
                                SRNO = rdr["SrNo1"].ToString(),
                                CURRENTDVRIP = rdr["Current_DVRIP"].ToString(),
                                DVRIP = rdr["DVRIP"].ToString(),
                                BRANCHCODE = rdr["Branch_Code"].ToString(),
                                ZONE = rdr["Zone"].ToString(),
                                HODSTATUS = rdr["HDDStatus1"].ToString(),
                                PANELSTATUS = rdr["Panel_Status"].ToString(),
                                DVRSTATUS = rdr["DVRStatus"].ToString(),
                                LASTUPDATE = rdr["LastUpdate1"].ToString(),
                                LASTPANELSUCCESS = rdr["Last_Panel_Success1"].ToString(),
                                LASTLOGINSUCCESS = rdr["Last_Login_Sucess1"].ToString(),
                                STATENAME = rdr["StateName"].ToString(),
                                ALTERNATEDVRIP = rdr["Alternate_DVRIP_1"].ToString(),
                                LOCATION = rdr["Location"].ToString(),
                                DVRNAME = rdr["DVR_Name"].ToString(),
                                DVRPORT = rdr["DVR_Port"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }

        [HttpGet]
        public JsonResult LoadDvrDataOfflineClientSite(string Client_site)
        {
            var data = new List<object>();

            string query = @"Select Row_Number() Over (order by Panels.SiteName)As SrNo1, dvrSites.Current_DVRIP, PanelDVRDetails.DVR_IP as DVRIP,Panels.Branch_Code,Panels.Zone,(case when isnull(hddstatus1,'N/A') = 'N/A' then DVRSites.HDDStatus2 else DVRSites.HDDStatus1 end) HDDStatus1,dvrSites.Panel_Status,DVrSites.DVRStatus,(convert(nvarchar(10),LastUpdate,103) + ' ' + convert(nvarchar(10),LastUpdate,108)) as LastUpdate1 , (convert(nvarchar(10),Last_Panel_Success,103) + ' ' + convert(nvarchar(10),Last_Panel_Success,108)) as Last_Panel_Success1 , (convert(nvarchar(10),Last_Login_Sucess,103) + ' ' + convert(nvarchar(10),Last_Login_Sucess,108)) as Last_Login_Sucess1,StateName,PanelDVRDetails.Alternate_DVRIP as Alternate_DVRIP_1,Panels.SiteName as Location ,PanelDVRDetails.DVR_Name, PanelDVRDetails.DVR_Port from (SELECT * FROM DVRSITES WHERE PanelSrNo in (select SrNo from Panels where RTRIM (LTRIM (Upper(Client_site))) like @Client_site and isNull(Deleted,0)=0 and Upper(Panels.UnderMaintainance) = 'LIVE')) DVRSites left outer join Panels on DVRSites.PanelSrNo = Panels.SrNo left outer join mst_State on mst_State.StateCode = Panels.StateID left outer join PanelDVRDetails on DVRSites.DVRIP = PanelDVRDetails.DVR_IP and DVRSites.DVRPORT = PanelDVRDetails.DVR_Port and PanelDVRDetails.PanelSrNo = Panels.SrNo where DVRSites.DVRStatus='DVR LOGIN UNSUCCESSFULL'  and isNull(DVRSites.Deleted,0)=0 and PanelDVRDetails.DVR_IP is not null order by DVRSites.PanelSrNo";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("HealthConnection")))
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
                                SRNO = rdr["SrNo1"].ToString(),
                                CURRENTDVRIP = rdr["Current_DVRIP"].ToString(),
                                DVRIP = rdr["DVRIP"].ToString(),
                                BRANCHCODE = rdr["Branch_Code"].ToString(),
                                ZONE = rdr["Zone"].ToString(),
                                HODSTATUS = rdr["HDDStatus1"].ToString(),
                                PANELSTATUS = rdr["Panel_Status"].ToString(),
                                DVRSTATUS = rdr["DVRStatus"].ToString(),
                                LASTUPDATE = rdr["LastUpdate1"].ToString(),
                                LASTPANELSUCCESS = rdr["Last_Panel_Success1"].ToString(),
                                LASTLOGINSUCCESS = rdr["Last_Login_Sucess1"].ToString(),
                                STATENAME = rdr["StateName"].ToString(),
                                ALTERNATEDVRIP = rdr["Alternate_DVRIP_1"].ToString(),
                                LOCATION = rdr["Location"].ToString(),
                                DVRNAME = rdr["DVR_Name"].ToString(),
                                DVRPORT = rdr["DVR_Port"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }

        [HttpGet]
        public JsonResult Get_CameraInfoForPanelDashboard(string DVRIP, string Client_site, string DVRPORT)
        {
            var data = new List<object>();

            string conStr = _configuration.GetConnectionString("HealthConnection");

            using (SqlConnection con = new SqlConnection(conStr))
            using (SqlCommand cmd = new SqlCommand("Get_CameraInfo_ForPanelDashboard", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@DVRIP", DVRIP);
                cmd.Parameters.AddWithValue("@Client_site", Client_site);
                cmd.Parameters.AddWithValue("@DVRPORT", DVRPORT);

                con.Open();

                using (SqlDataReader rdr = cmd.ExecuteReader())
                {
                    while (rdr.Read())
                    {
                        data.Add(new
                        {
                            CHANNELNO = rdr["ChannelNo"].ToString(),
                            LASTRECORDINGDATE = rdr["Last_Recording_Date"].ToString(),
                            OLDESTRECORDINGDATE = rdr["Oldest_Recording_Date"].ToString(),
                            LASTRECORDINGDATE1 = rdr["Last_Recording_Date1"].ToString(),
                            DAYSREC = rdr["days_rec"].ToString()
                        });
                    }
                }

            }
            return Json(data);
        }

        [HttpGet]
        public JsonResult LoadDiskSpace(string DVRIP, string Client_site, string DVRPORT)
        {
            var data = new List<object>();

            string conStr = _configuration.GetConnectionString("HealthConnection");

            using (SqlConnection con = new SqlConnection(conStr))
            using (SqlCommand cmd = new SqlCommand("Get_CameraInfo_DiskSpaceN_MultiDVR", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@DVRIP", DVRIP);
                cmd.Parameters.AddWithValue("@Client_site", Client_site);
                cmd.Parameters.AddWithValue("@DVRPORT", DVRPORT);

                con.Open();

                var result = cmd.ExecuteScalar()?.ToString();

                return Json(result);

            }
        }
    }
}
