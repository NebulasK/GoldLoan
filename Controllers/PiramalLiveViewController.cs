using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Data;
using System.Data.SqlClient;
using System.Net;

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
			_environment = environment;
		}
		public IActionResult PiramalLiveView()
		{
			ViewBag.ClientList = _clientService.GetClients();
			return View("~/Views/Views/PiramalLiveView.cshtml");
		}

		[HttpGet]
		public IActionResult CreateNebFile(string DVR_IPPORT)
		{
			string PiramalTicketPath = _configuration["NebFiles:PiramalTicketPath"];

			try
			{
				bool fileCreated = false;
				string json = "";
				string[] SplitedValues = DVR_IPPORT.Split('_');
				string[] LiveCams;

				DataSet ds = new DataSet();

				using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
				{
					string query = @"SELECT DVR_Model,DVR_IP,Live_Cameras
                                 FROM PanelDVRDetails
                                 WHERE DVR_IP=@DVRIP AND DVR_Port=@DVRPort";

					SqlDataAdapter da = new SqlDataAdapter(query, con);
					da.SelectCommand.Parameters.AddWithValue("@DVRIP", SplitedValues[0]);
					da.SelectCommand.Parameters.AddWithValue("@DVRPort", SplitedValues[1]);
					da.Fill(ds);
				}

				if (ds.Tables[0].Rows.Count > 0)
				{
					string dvrModel = ds.Tables[0].Rows[0]["DVR_Model"].ToString().ToUpper();

					if (dvrModel == "HONEYWELL" || dvrModel == "SPARSH")
					{
						string folder = dvrModel == "HONEYWELL"
							? "Honeywell_Ticket"
							: "Tickets";

						string liveCameras = ds.Tables[0].Rows[0]["LiveCameras"].ToString();
						LiveCams = liveCameras.Split(',');

						foreach (string cam in LiveCams)
						{
							string filePath = Path.Combine(
								//_environment.WebRootPath,
								PiramalTicketPath,
								folder,
								$"{DVR_IPPORT}_{cam}.neb");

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
						string filePath = Path.Combine(
							PiramalTicketPath,
							"Tickets",
							$"{DVR_IPPORT}.neb");

						if (!System.IO.File.Exists(filePath))
						{
							using (System.IO.File.Create(filePath))
							{
							}

							fileCreated = true;
						}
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
