using DocumentFormat.OpenXml.Office2010.Excel;
using DocumentFormat.OpenXml.Wordprocessing;
using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
    public class SiteHealthQCController : Controller
    {
        private readonly IConfiguration _configuration;
        public SiteHealthQCController(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public IActionResult SiteHealthQC()
        {
            return View("~/Views/QC/SiteHealthQC.cshtml");
        }

        [HttpGet]
        public JsonResult getStatusClient_siteQc_MultiDVR(string Client_site)
        {
            string conStr = _configuration.GetConnectionString("HealthConnection");

            using (SqlConnection con = new SqlConnection(conStr))
            using (SqlCommand cmd = new SqlCommand("GetLoadDVRStatusClient_siteNQc_MultiDVR", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@Client_site", Client_site);

                con.Open();

                var result = cmd.ExecuteScalar()?.ToString();

                return Json(result);
            }
        }

        [HttpGet]
        public JsonResult LoadDvrDataClient_siteQc_MultiDVR(string Client_site)
        {
            var data = new List<object>();

            string query = @"Select Row_Number() Over (order by Panels.SiteName)As SrNo1,PanelDVRDetails.DVR_Name as DVRName , dvrSites.Current_DVRIP, PanelDVRDetails.DVR_IP as DVRIP,Panels.Branch_Code,Panels.Zone, HDDStatus1,dvrSites.Panel_Status,DVrSites.DVRStatus, (convert(nvarchar(10),LastUpdate,103) + ' ' + convert(nvarchar(10),LastUpdate,108)) as LastUpdate1 , (convert(nvarchar(10),Last_Panel_Success,103) + ' ' + convert(nvarchar(10),Last_Panel_Success,108)) as Last_Panel_Success1 , (convert(nvarchar(10),Last_Login_Sucess,103) + ' ' + convert(nvarchar(10),Last_Login_Sucess,108)) as Last_Login_Sucess1,StateName,PanelDVRDetails.Alternate_DVRIP as Alternate_DVRIP_1, Panels.SiteName   as Location ,PanelDVRDetails.DVR_Port  as DVR_Port , (case when Panels.Client_Site = 'CULTFIT' then 'CUREFOODS' else Upper(Panels.Client_Site) end) as Client_Site1 from (SELECT * FROM DVRSITES WHERE PanelSrNo in (select SrNo from Panels where     isNull(Deleted,0)=0 and Upper(Panels.UnderMaintainance) = 'QC')) DVRSites left outer join mst_State on mst_State.StateCode = DVRSites.StateID left outer join Panels on DVRSites.PanelSrNo = Panels.SrNo left outer join PanelDVRDetails on DVRSites.PanelSrNo = PanelDVRDetails.PanelSrNo and DVRSites.DVRIP = PanelDVRDetails.DVR_IP and DVRSites.DVRPORT = PanelDVRDetails.DVR_Port where   DVRSites.DVRStatus='DVR LOGIN SUCCESSFULL'   and isNull(DVRSites.Deleted,0)=0 and PanelDVRDetails.DVR_IP is not null order by DVRSites.SiteName";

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
                                CLIENTSITE = rdr["Client_Site1"].ToString(),
                                LOCATION = rdr["Location"].ToString(),
                                DVRNAME = rdr["DVRName"].ToString(),
                                DVRIP = rdr["DVRIP"].ToString(),
                                HODSTATUS = rdr["HDDStatus1"].ToString(),
                                LASTLOGINSUCESS = rdr["Last_Login_Sucess1"].ToString(),
                                LASTPANELSUCCESS = rdr["Last_Panel_Success1"].ToString(),
                                LASTUPDATE = rdr["LastUpdate1"].ToString(),
                                ALTERNATEDVRIP = rdr["Alternate_DVRIP_1"].ToString(),
                                CURRENTDVRIP = rdr["Current_DVRIP"].ToString(),
                                BRANCHCODE = rdr["Branch_Code"].ToString(),
                                STATENAME = rdr["StateName"].ToString(),
                                ZONE = rdr["Zone"].ToString(),
                                PANELSTATUS = rdr["Panel_Status"].ToString(),
                                DVRSTATUS = rdr["DVRStatus"].ToString(),
                                DVRPORT = rdr["DVR_Port"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }

        [HttpGet]
        public JsonResult LoadDvrDataOfflineClient_siteQc_MultiDVR(string Client_site)
        {
            var data = new List<object>();

            string query = @"Select Row_Number() Over (order by Panels.SiteName)As SrNo1, PanelDVRDetails.DVR_Name as DVRName ,dvrSites.Current_DVRIP, PanelDVRDetails.DVR_IP as DVRIP,Panels.Branch_Code,Panels.Zone,  HDDStatus1,dvrSites.Panel_Status,DVrSites.DVRStatus, (convert(nvarchar(10),LastUpdate,103) + ' ' + convert(nvarchar(10),LastUpdate,108)) as LastUpdate1 , (convert(nvarchar(10),Last_Panel_Success,103) + ' ' + convert(nvarchar(10),Last_Panel_Success,108)) as Last_Panel_Success1 , (convert(nvarchar(10),Last_Login_Sucess,103) + ' ' + convert(nvarchar(10),Last_Login_Sucess,108)) as Last_Login_Sucess1 ,StateName,PanelDVRDetails.Alternate_DVRIP as Alternate_DVRIP_1, Panels.SiteName +'-' + PanelDVRDetails.DVR_Name as Location ,PanelDVRDetails.DVR_Port  as DVR_Port , (case when Panels.Client_Site = 'CULTFIT' then 'CUREFOODS' else Upper(Panels.Client_Site) end) as Client_Site1 from (SELECT * FROM DVRSITES WHERE PanelSrNo in (select SrNo from Panels where    isNull(Deleted,0)=0 and Upper(Panels.UnderMaintainance) = 'QC')) DVRSites left outer join mst_State on mst_State.StateCode = DVRSites.StateID left outer join Panels on DVRSites.PanelSrNo= Panels.SrNo left outer join PanelDVRDetails on DVRSites.PanelSrNo = PanelDVRDetails.PanelSrNo and DVRSites.DVRIP = PanelDVRDetails.DVR_IP and DVRSites.DVRPORT = PanelDVRDetails.DVR_Port where   DVRSites.DVRStatus='DVR LOGIN UNSUCCESSFULL'   and isNull(DVRSites.Deleted,0)=0 and PanelDVRDetails.DVR_IP is not null order by DVRSites.SiteName ";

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
                                CLIENTSITE = rdr["Client_Site1"].ToString(),
                                LOCATION = rdr["Location"].ToString(),
                                DVRNAME = rdr["DVRName"].ToString(),
                                DVRIP = rdr["DVRIP"].ToString(),
                                HODSTATUS = rdr["HDDStatus1"].ToString(),
                                LASTLOGINSUCESS = rdr["Last_Login_Sucess1"].ToString(),
                                LASTPANELSUCCESS = rdr["Last_Panel_Success1"].ToString(),
                                LASTUPDATE = rdr["LastUpdate1"].ToString(),
                                ALTERNATEDVRIP = rdr["Alternate_DVRIP_1"].ToString(),
                                CURRENTDVRIP = rdr["Current_DVRIP"].ToString(),
                                BRANCHCODE = rdr["Branch_Code"].ToString(),
                                STATENAME = rdr["StateName"].ToString(),
                                ZONE = rdr["Zone"].ToString(),
                                PANELSTATUS = rdr["Panel_Status"].ToString(),
                                DVRSTATUS = rdr["DVRStatus"].ToString(),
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
