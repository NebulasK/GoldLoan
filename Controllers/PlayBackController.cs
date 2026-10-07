using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Data;
using System.Data.SqlClient;
using System.Net;

namespace ICMS.Controllers
{
    public class PlayBackController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;
        private readonly IWebHostEnvironment _environment;

        public PlayBackController(ClientService clientService, IConfiguration configuration, IWebHostEnvironment environment)
        {
            _clientService = clientService;
            _configuration = configuration;
            _environment = environment;
            _environment = environment;
        }
        public IActionResult PlayBack()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/Views/PlayBack.cshtml");
        }

        [HttpGet]
        public JsonResult GetBranchList(string clientSite)
        {
            var data = new List<object>();

            string query = @"select SrNo, SiteName,DVR_IP,Panel_ID,Panel_IP,[ATM 1 ID] as Branch_Code, ActiveCameras as NoofCamera,ActiveCameras  from Panels where UnderMaintainance in('Live','Test')  and CLIENT_SITE = @ClientSite order by SiteName";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.CommandType = CommandType.Text;
                    cmd.Parameters.AddWithValue("@ClientSite", clientSite);

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                SRNO = rdr["SrNo"].ToString(),
                                SITENAME = rdr["SiteName"].ToString(),
                                DVRIP = rdr["DVR_IP"].ToString(),
                                PANELID = rdr["Panel_ID"].ToString(),
                                PANELIP = rdr["Panel_IP"].ToString(),
                                BRANCHCODE = rdr["Branch_Code"].ToString(),
                                NOCAM = rdr["NoofCamera"].ToString(),
                                ACTIVECAM = rdr["ActiveCameras"].ToString()
                            });
                        }
                    }
                }
            }

            return Json(data);
        }

        [HttpGet]
        public JsonResult GetDVRList(int SrNo)
        {
            var data = new List<object>();

            string query = @"select PanelDVRDetails.Live_Cameras as LiveCAM,PanelDVRDetails.SrNo As PDDSrno,*,PanelDVRDetails.DVR_IP+'_'+convert(nvarchar(20),PanelDVRDetails.DVR_Port)+'_'+convert(nvarchar(20),PanelSrNo) as dvrip_port_PanelSrNo,PanelDVRDetails.DVR_IP+'_'+convert(nvarchar(20),PanelDVRDetails.DVR_Port)+'_'+ convert(nvarchar(20),convert(int,len(Live_Cameras) - len(replace(Live_Cameras, ',', '')) +1) + IsNull(PanelDVRDetails.Digital_CH,0))+'_'+PanelDVRDetails.DVR_Model as dvrip_port_Cam from PanelDVRDetails left outer join panels on panels.srno= PanelDVRDetails.PanelSrNo  where PanelSrNo  = @SrNo";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.CommandType = CommandType.Text;
                    cmd.Parameters.AddWithValue("@SrNo", SrNo);

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                DVRIPPORTCAM = rdr["dvrip_port_Cam"].ToString(),
                                DVRNAME = rdr["DVR_Name"].ToString(),
                                PDDSRNO = rdr["PDDSrno"].ToString(),
                                LIVECAM = rdr["LiveCAM"].ToString()

                            });
                        }
                    }
                }
            }

            return Json(data);
        }

        [HttpGet]
        public JsonResult GetSiteInfo(string DVRIP, string DVRPORT)
        {
            var data = new List<object>();

            string query = @"select P.SiteName,Address,P.Branch_Code,PDD.NoOfCamera,(case when DVRStatus = 'DVR LOGIN SUCCESSFULL' then 'ACTIVE' else 'INACTIVE' end   ) as Status,DVR_Name,Live_Cameras from panels P inner join paneldvrdetails PDD on P.SrNo = PDD.PanelSrNo inner join DVRSites DS on PDD.PanelSrNo = DS.PanelSrNo and PDD.DVR_IP = DS.DVRIP and PDD.DVR_Port = DS.DVRPORT where PDD.DVR_IP = @DVRIP and PDD.DVR_Port = @DVRPORT";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.CommandType = CommandType.Text;
                    cmd.Parameters.AddWithValue("@DVRIP", DVRIP);
                    cmd.Parameters.AddWithValue("@DVRPORT", DVRPORT);

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                SITENAME = rdr["SiteName"].ToString(),
                                ADDRESS = rdr["Address"].ToString(),
                                BRANCHCODE = rdr["Branch_Code"].ToString(),
                                NOCAM = rdr["NoOfCamera"].ToString(),
                                STATUS = rdr["Status"].ToString(),
                                LIVECAM = rdr["Live_Cameras"].ToString()
                            });
                        }
                    }
                }
            }

            return Json(data);
        }

        [HttpGet]
        public IActionResult CreateNebPlaybackFile(string DVR_IPPORT, string TicketData)
        {
            string TicketPath = _configuration["NebFiles:TicketPath"];

            try
            {
                string folderPath = Path.Combine(TicketPath, "TicketsPlayBack");

                // Create folder if it does not exist
                if (!Directory.Exists(folderPath))
                {
                    Directory.CreateDirectory(folderPath);
                }

                string filePath = Path.Combine(
                    folderPath,
                    $"{DVR_IPPORT}.neb");

                if (!System.IO.File.Exists(filePath))
                {
                    System.IO.File.WriteAllText(filePath, TicketData);

                    return Ok("Neb Playback File Created");
                }

                return Ok("Neb Playback File Already Exists");
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }


        [HttpGet]
        public IActionResult GetImage(string GUID)
        {
            try
            {
                string folderPath = _configuration["NebFiles:TicketPath"];

                string fileName = $"{GUID}.jpg";

                string imagePath = Path.Combine(folderPath + "\\PlayBack", fileName);

                if (!System.IO.File.Exists(imagePath))
                {
                    fileName = "not_init.jpg";
                    imagePath = Path.Combine(folderPath, fileName);
                    var streamNoimg = new FileStream(imagePath, FileMode.Open, FileAccess.Read);
                    return File(streamNoimg, "image/jpeg");
                }

                var stream = new FileStream(imagePath, FileMode.Open, FileAccess.Read);

                return File(stream, "image/jpeg");
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

    }
}
