using DocumentFormat.OpenXml.Spreadsheet;
using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;


namespace ICMS.Controllers
{
    public class LiveViewHDFCPhaseController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;
        private readonly IWebHostEnvironment _environment;
        public LiveViewHDFCPhaseController(ClientService clientService, IConfiguration configuration, IWebHostEnvironment environment)
        {
            _clientService = clientService;
            _configuration = configuration;
            _environment = environment;
        }

        public IActionResult LiveViewHDFCPhase()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/Views/LiveViewHDFCPhase.cshtml");
        }

        [HttpGet]
        public IActionResult CreateNebFileHDFCPhase(string DVR_IPPORT)
        {
            string TicketPath = _configuration["NebFiles:TicketPath"];

            try
            {
                bool fileCreated = false;

                if (string.IsNullOrEmpty(DVR_IPPORT))
                {
                    return BadRequest("DVR_IPPORT is required.");
                }

                string[] SplitedValues = DVR_IPPORT.Split('_');

                if (SplitedValues.Length < 2)
                {
                    return BadRequest("Invalid DVR_IPPORT format.");
                }

                string dvrIp = SplitedValues[0];
                string dvrPort = SplitedValues[1];
                DataSet ds = new DataSet();

                using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
                {
                    string query = @" SELECT DVR_Model,DVR_IP,Live_Cameras FROM PanelDVRDetails  WHERE DVR_IP = @DVRIP AND DVR_Port = @DVRPort";
                    SqlDataAdapter da = new SqlDataAdapter(query, con);
                    da.SelectCommand.Parameters.AddWithValue("@DVRIP", dvrIp);
                    da.SelectCommand.Parameters.AddWithValue("@DVRPort", dvrPort);
                    da.Fill(ds);
                }

                if (ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return Ok("DVR Details Not Found");
                }

                string dvrModel = ds.Tables[0].Rows[0]["DVR_Model"].ToString().ToUpper();
                string liveCameras = ds.Tables[0].Rows[0]["Live_Cameras"].ToString();
                string[] LiveCams = liveCameras.Split(',');

                // =====================================================
                // HONEYWELL / SPARSH
                // =====================================================

                if (dvrModel == "HONEYWELL" || dvrModel == "SPARSH")
                {
                    string folder = dvrModel == "HONEYWELL" ? "Honeywell_Ticket" : "Tickets";

                    foreach (string cam in LiveCams)
                    {
                        if (string.IsNullOrWhiteSpace(cam))
                            continue;

                        string filePath = Path.Combine(TicketPath, folder, $"{DVR_IPPORT}_{cam.Trim()}.neb");
                        string directory = Path.GetDirectoryName(filePath);

                        if (!Directory.Exists(directory))
                        {
                            Directory.CreateDirectory(directory);
                        }

                        if (!System.IO.File.Exists(filePath))
                        {
                            using (System.IO.File.Create(filePath))
                            {
                            }

                            fileCreated = true;
                        }
                    }
                }
                else
                {
                    // OTHER DVR
                    string filePath = Path.Combine(TicketPath, "Tickets", $"{DVR_IPPORT}.neb");
                    string directory = Path.GetDirectoryName(filePath);

                    if (!Directory.Exists(directory))
                    {
                        Directory.CreateDirectory(directory);
                    }

                    if (!System.IO.File.Exists(filePath))
                    {
                        using (System.IO.File.Create(filePath))
                        {
                        }

                        fileCreated = true;
                    }
                }

                if (fileCreated)
                {
                    return Ok("Neb File Created");
                }
                return Ok("Neb File Already Exists");
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }


        [HttpGet]
        public IActionResult GetImage(string DVRIP, string DVRPORT, string CAMNO)
        {
            try
            {
                string folderPath = _configuration["NebFiles:ImagePath"];
                string fileName = $"{DVRIP}_{DVRPORT}_{CAMNO}.jpg";
                string imagePath = Path.Combine(folderPath, fileName);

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