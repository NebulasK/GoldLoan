
using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
    public class PiramalLiveViewController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;
        private readonly IWebHostEnvironment _environment;

        public PiramalLiveViewController(ClientService clientService, IConfiguration configuration, IWebHostEnvironment environment)
        {
            _clientService = clientService;
            _configuration = configuration;
            _environment = environment;
        }
        public IActionResult PiramalLiveView()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/Views/PiramalLiveView.cshtml");
        }

        [HttpGet]
        public IActionResult CreateNebFilePiramal(string Client_site, string Camera)
        {
            string PiramalTicketPath = _configuration["NebFiles:PiramalTicketPath"];
            try
            {
                if (string.IsNullOrWhiteSpace(Client_site))
                {
                    return BadRequest("Client_site is required.");
                }

                if (string.IsNullOrWhiteSpace(Camera))
                {
                    return BadRequest("Camera is required.");
                }

                if (string.IsNullOrWhiteSpace(PiramalTicketPath))
                {
                    return StatusCode(500, "NebFiles:PiramalTicketPath is missing in appsettings.json");
                }

                string dvrList = "";
                DataSet ds = new DataSet();

                using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
                {
                    string query = @"SELECT DVR_IP  + '_' + CONVERT(nvarchar(50), DVR_PORT) AS DVR_IP, (SELECT STRING_AGG(DVR_IP + '_' + CONVERT(nvarchar(50), DVR_PORT),'|') FROM Panels WHERE CLIENT_SITE = @ClientSite) AS DVR_List				FROM Panels WHERE CLIENT_SITE = @ClientSite";
                    SqlDataAdapter da = new SqlDataAdapter(query, con);
                    da.SelectCommand.Parameters.AddWithValue("@ClientSite", Client_site);
                    da.Fill(ds);
                }

                if (ds.Tables.Count > 0 && ds.Tables[0].Rows.Count > 0)
                {
                    dvrList = ds.Tables[0].Rows[0]["DVR_List"].ToString();

                    foreach (DataRow row in ds.Tables[0].Rows)
                    {
                        string dvrIp = row["DVR_IP"].ToString();
                        string filePath = Path.Combine(PiramalTicketPath, $"{dvrIp}_{Camera}.neb");

                        using (System.IO.File.Create(filePath))
                        {

                        }
                    }
                }

                return Ok(ds.Tables[0].Rows.Count + "$" + dvrList);
            }
            catch (Exception ex)
            {
                Console.WriteLine("CreateNebFilePiramal Error: " + ex.ToString());
                return StatusCode(500, ex.Message);
            }
        }

        [HttpGet]
        public IActionResult GetImage(string DVRIP, string DVRPORT, string CAMNO)
        {
            try
            {
                string folderPath = _configuration["NebFiles:PiramalImagePath"];

                if (string.IsNullOrWhiteSpace(folderPath))
                {
                    return StatusCode(500, "NebFiles:PiramalImagePath is missing in appsettings.json");
                }

                if (string.IsNullOrWhiteSpace(DVRIP))
                {
                    return BadRequest("DVRIP is required.");
                }

                if (string.IsNullOrWhiteSpace(DVRPORT))
                {
                    return BadRequest("DVRPORT is required.");
                }

                if (string.IsNullOrWhiteSpace(CAMNO))

                {
                    return BadRequest("CAMNO is required.");
                }

                string fileName = $"{DVRIP}_{DVRPORT}_{CAMNO}.jpg";
                string PiramalImagePath = Path.Combine(folderPath, fileName);
                Console.WriteLine("PiramalImagePath : " + folderPath);
                Console.WriteLine("FileName  : " + fileName);
                Console.WriteLine("FullPath  : " + PiramalImagePath);

                if (System.IO.File.Exists(PiramalImagePath))
                {
                    return PhysicalFile(PiramalImagePath, "image/jpeg");
                }

                string noPiramalImagePath = Path.Combine(folderPath, "not_init.jpg");

                if (System.IO.File.Exists(noPiramalImagePath))
                {
                    return PhysicalFile(noPiramalImagePath, "image/jpeg");
                }

                return NotFound("Camera image not found: " + PiramalImagePath);
            }
            catch (Exception ex)
            {
                Console.WriteLine("GetImage Error: " + ex.ToString());
                return StatusCode(500, ex.Message);
            }
        }
    }
}