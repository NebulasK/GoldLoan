using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
    public class AIHealthController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;

        public AIHealthController(ClientService clientService, IConfiguration configuration)
        {
            _clientService = clientService;
            _configuration = configuration;
        }
        public IActionResult AIHealth()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/Views/AIHealth.cshtml");
        }

        [HttpGet]
        public JsonResult GetAIDeviceCountData(string clientCode)
        {
            string conStr = _configuration.GetConnectionString("CAMSConnection");
            using (SqlConnection con = new SqlConnection(conStr))
            using (SqlCommand cmd = new SqlCommand("GetLoadAIDeviceStatusClient_SiteN", con))
            {
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@Client_site", clientCode);
                con.Open();
                var result = cmd.ExecuteScalar()?.ToString();
                var data = result.Split('|');
                return Json(new
                {
                    deviceonline = data[0],
                    deviceoffline = data[1],
                });
            }
        }

        [HttpGet]
        public JsonResult GetAIHealthOnlineDeviceData(string clientCode)
        {
            var data = new List<object>();
            string query = @"Select Row_Number() Over (order by Panels.SiteName)As SrNo1, Panels.[ATM 1 ID] as ATM1ID, Panels.DVR_IP as Current_DVRIP, Panels.DVR_IP as DVRIP,Panels.Branch_Code,Panels.Zone,(case when isnull(LAST_STATUS,'N/A') = 'N/A' then 'N/A' else LAST_STATUS end) AIStatus1,(convert(nvarchar(10),AI_Last_Updated,103) + ' ' + convert(nvarchar(10),AI_Last_Updated,108)) as LastUpdate1 , StateName,Panels.Alternate_DVRIP as Alternate_DVRIP_1,Panels.SiteName as Location  from Panels inner join mst_State on mst_State.StateCode = Panels.StateID  where   RTRIM (LTRIM (Upper(Client_site))) like @clientCode  and Upper(Panels.UnderMaintainance) = 'LIVE'  and dateDiff(MINUTE,AI_Last_Updated,getdate()) < 1440 order by Panels.SiteName ";
            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.CommandType = CommandType.Text;
                    cmd.Parameters.AddWithValue("@clientCode", clientCode);
                    con.Open();
                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                SRNO = rdr["SrNo1"].ToString(),
                                LOCATION = rdr["Location"].ToString(),
                                DEVICEIP = rdr["DVRIP"].ToString(),
                                AISTATUS = rdr["AIStatus1"].ToString(),
                                STATUS = rdr["AIStatus1"].ToString(),
                                LASTC = rdr["LastUpdate1"].ToString(),
                                ADIP = rdr["Alternate_DVRIP_1"].ToString(),
                                CDIP = rdr["Current_DVRIP"].ToString(),
                                BCODE = rdr["Branch_Code"].ToString(),
                                STATE = rdr["StateName"].ToString(),
                                ZONE = rdr["Zone"].ToString(),
                                ATMID = rdr["ATM1ID"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }

        [HttpGet]
        public JsonResult GetAIHealthOfflineDeviceData(string clientCode)
        {
            var data = new List<object>();
            string query = @"Select Row_Number() Over (order by Panels.SiteName)As SrNo1, Panels.[ATM 1 ID] as ATM1ID, Panels.DVR_IP as Current_DVRIP, Panels.DVR_IP as DVRIP,Panels.Branch_Code,Panels.Zone,(case when isnull(LAST_STATUS,'N/A') = 'N/A' then 'N/A' else LAST_STATUS end) AIStatus1,(convert(nvarchar(10),AI_Last_Updated,103) + ' ' + convert(nvarchar(10),AI_Last_Updated,108)) as LastUpdate1 , StateName,Panels.Alternate_DVRIP as Alternate_DVRIP_1,Panels.SiteName as Location  from Panels inner join mst_State on mst_State.StateCode = Panels.StateID  where   RTRIM (LTRIM (Upper(Client_site))) like @clientCode  and Upper(Panels.UnderMaintainance) = 'LIVE'  and (dateDiff(MINUTE,AI_Last_Updated,getdate()) > 1440 Or AI_Last_Updated is null) order by Panels.SiteName ";
            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.CommandType = CommandType.Text;
                    cmd.Parameters.AddWithValue("@clientCode", clientCode);
                    con.Open();
                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                SRNO = rdr["SrNo1"].ToString(),
                                LOCATION = rdr["Location"].ToString(),
                                DEVICEIP = rdr["DVRIP"].ToString(),
                                AISTATUS = rdr["AIStatus1"].ToString(),
                                STATUS = rdr["AIStatus1"].ToString(),
                                LASTC = rdr["LastUpdate1"].ToString(),
                                ADIP = rdr["Alternate_DVRIP_1"].ToString(),
                                CDIP = rdr["Current_DVRIP"].ToString(),
                                BCODE = rdr["Branch_Code"].ToString(),
                                STATE = rdr["StateName"].ToString(),
                                ZONE = rdr["Zone"].ToString(),
                                ATMID = rdr["ATM1ID"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }
    }
}
