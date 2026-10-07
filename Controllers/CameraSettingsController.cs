using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
    public class CameraSettingsController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;

        public CameraSettingsController(ClientService clientService, IConfiguration configuration)
        {
            _clientService = clientService;
            _configuration = configuration;
        }

        public IActionResult CameraSettings()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/Configuration/CameraSettings.cshtml");
        }

        // Load Site wise DVR Data

        [HttpGet]
        public JsonResult LoadDVRComboAsSiteWise(string PanelSrNo)
        {
            var data = new List<object>();

            string query = @"select *,PanelDVRDetails.DVR_IP+'_'+convert(nvarchar(20),PanelDVRDetails.DVR_Port)+'_'+convert(nvarchar(20),PanelSrNo) as dvrip_port_PanelSrNo, PanelDVRDetails.DVR_IP+'_'+convert(nvarchar(20),PanelDVRDetails.DVR_Port)+'_'+convert(nvarchar(20),PanelDVRDetails.NoOfCamera),PanelDVRDetails.DVR_IP+'_'+convert(nvarchar(20),PanelDVRDetails.DVR_Port)+'_'+  convert(nvarchar(20),convert(int,len(Live_Cameras) - len(replace(Live_Cameras, ',', '')) +1) + IsNull(PanelDVRDetails.Digital_CH,0))+'_'+PanelDVRDetails.DVR_Model as dvrip_port_Cam from PanelDVRDetails left outer join panels on panels.srno= PanelDVRDetails.PanelSrNo  where PanelSrNo  =@PanelSrNo";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@PanelSrNo", PanelSrNo);

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                DVRIPPORTPANELSRNO = rdr["dvrip_port_PanelSrNo"].ToString(),
                                DVRNAME = rdr["DVR_Name"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }

        [HttpGet]
        public JsonResult GetCameraInfoForReport(string DVRIP, string Client_Site, string DVRPORT)
        {
            var data = new List<object>();

            string query = @"Get_CameraInfo_ForReport";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("HealthConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.CommandType = CommandType.StoredProcedure;

                    cmd.Parameters.AddWithValue("@DVRIP", DVRIP);
                    cmd.Parameters.AddWithValue("@Client_Site", Client_Site);
                    cmd.Parameters.AddWithValue("@DVRPORT", DVRPORT);

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                INCRNO = rdr["IncrNo"].ToString(),
                                CHANNELNO = rdr["ChannelNo"].ToString(),
                                LASTRECORDINGDATE = rdr["Last_Recording_Date1"].ToString(),
                                OLDESTRECORDINGDATE = rdr["Oldest_Recording_Date1"].ToString(),
                                SHOWREPORT = rdr["Show_Report"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }
                
[HttpPost]
        public IActionResult UpdateCameraStatus(string Status, int id)
        {
            try
            {
                int status = 0;
                if (Status == "Yes")
                {
                    status = 1;
                }

                string query = @"Update dvrcameradetails set Is_Visible= @status where IncrNo = @id ";

                using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("HealthConnection")))
                {
                    con.Open();

                    using (SqlCommand cmd = new SqlCommand(query, con))
                    {
                        cmd.Parameters.AddWithValue("@id", id);
                        cmd.Parameters.AddWithValue("@status", status);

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

    }
}
