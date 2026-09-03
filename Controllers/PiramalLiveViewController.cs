using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Data;
using System.Data.SqlClient;
using System.Net;
using System.Reflection.Metadata;
using static System.Runtime.InteropServices.JavaScript.JSType;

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
		public IActionResult CreateNebFilePiramal(string Client_site, string Camera)
		{
			string PiramalTicketPath = _configuration["NebFiles:PiramalTicketPath"];

			try
			{
				string dvrList = "";

				DataSet ds = new DataSet();

				using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
				{
					string query = @"SELECT  DVR_IP + '_' + CONVERT(nvarchar(50), DVR_PORT) AS DVR_IP,(SELECT STRING_AGG(DVR_IP + '_' + CONVERT(nvarchar(50), DVR_PORT),  '|' ) FROM Panels WHERE CLIENT_SITE = @ClientSite ) AS DVR_List FROM Panels WHERE CLIENT_SITE = @ClientSite";

					SqlDataAdapter da = new SqlDataAdapter(query, con);

					da.SelectCommand.Parameters.AddWithValue("@ClientSite", Client_site);

					da.Fill(ds);
				}

				if (ds.Tables[0].Rows.Count > 0)
				{
					dvrList = ds.Tables[0].Rows[0]["DVR_List"].ToString();

					foreach (DataRow row in ds.Tables[0].Rows)
					{
						string dvrIp = row["DVR_IP"].ToString();

						string filePath = Path.Combine(
							PiramalTicketPath,$"{dvrIp}_{Camera}.neb"
						);

						if (!System.IO.File.Exists(filePath))
						{
								using (System.IO.File.Create(filePath))
							{
							}
						}
					}
				}

				return Ok(ds.Tables[0].Rows.Count + "$" + dvrList
				);
			}
			catch (Exception ex)
			{
				return StatusCode(500, ex.Message);
			}
		}



		//[HttpGet]
		//public IActionResult GetImage(string DVRIP, string DVRPORT, string CAMNO)
		//{
		//	try
		//	{
		//		string folderPath = _configuration["NebFiles:ImagePath"];

		//		string fileName = $"{DVRIP}_{DVRPORT}_{CAMNO}.jpg";

		//		string imagePath = Path.Combine(folderPath, fileName);

		//		if (!System.IO.File.Exists(imagePath))
		//		{
		//			fileName = "not_init.jpg";
		//			imagePath = Path.Combine(folderPath, fileName);
		//			var streamNoimg = new FileStream(imagePath, FileMode.Open, FileAccess.Read);
		//			return File(streamNoimg, "image/jpeg");
		//		}

		//		var stream = new FileStream(imagePath, FileMode.Open, FileAccess.Read);

		//		return File(stream, "image/jpeg");
		//	}
		//	catch (Exception ex)
		//	{
		//		return BadRequest(ex.Message);
		//	}
		//}

		//[HttpGet]
		//public IActionResult GetImage(string DVRIP, string DVRPORT, string CAMNO)
		//{
		//	try
		//	{
		//		string folderPath = _configuration["NebFiles:PiramalImagePath"];

		//		string fileName = $"{DVRIP}_{DVRPORT}_{CAMNO}.jpg";

		//		string imagePath = Path.Combine(folderPath, fileName);

		//		if (!System.IO.File.Exists(imagePath))
		//		{
		//			fileName = "not_init.jpg";

		//			imagePath = Path.Combine(folderPath, fileName);

		//			var streamNoimg = new FileStream(
		//				imagePath,
		//				FileMode.Open,
		//				FileAccess.Read
		//			);

		//			return File(streamNoimg, "image/jpeg");
		//		}

		//		var stream = new FileStream(
		//			imagePath,
		//			FileMode.Open,
		//			FileAccess.Read
		//		);

		//		return File(stream, "image/jpeg");
		//	}
		//	catch (Exception ex)
		//	{
		//		return BadRequest(ex.Message);
		//	}
		//}


		//[HttpGet]
		//public IActionResult GetImage(string DVRIP, string DVRPORT, string CAMNO)
		//{
		//	try
		//	{
		//		string folderPath = _configuration["NebFiles:PiramalImagePath"];

		//		string fileName = $"{DVRIP}_{DVRPORT}_{CAMNO}.jpg";

		//		string imagePath = Path.Combine(folderPath, fileName);

		//		if (!System.IO.File.Exists(imagePath))
		//		{
		//			fileName = "not_init.jpg";
		//			imagePath = Path.Combine(folderPath, fileName);

		//			var streamNoimg = new FileStream(
		//				imagePath,
		//				FileMode.Open,
		//				FileAccess.Read
		//			);

		//			return File(streamNoimg, "image/jpeg");
		//		}

		//		var stream = new FileStream(
		//			imagePath,
		//			FileMode.Open,
		//			FileAccess.Read
		//		);

		//		return File(stream, "image/jpeg");
		//	}
		//	catch (Exception ex)
		//	{
		//		return BadRequest(ex.Message);
		//	}
		//}


		[HttpGet]
		public IActionResult GetImage(string DVRIP, string DVRPORT, string CAMNO)
		{
			try
			{
				string folderPath = _configuration["NebFiles:PiramalImagePath"];

				string fileName = $"{DVRIP}_{DVRPORT}_{CAMNO}.jpg";

				string imagePath = Path.Combine(folderPath, fileName);

				if (!System.IO.File.Exists(imagePath))
				{
					string noImagePath = Path.Combine(folderPath, "not_init.jpg");

					Console.WriteLine("Image not found.");
					Console.WriteLine("Using : " + noImagePath);

					if (!System.IO.File.Exists(noImagePath))
					{
						return NotFound("not_init.jpg not found: " + noImagePath);
					}

					var streamNoimg = new FileStream(noImagePath,FileMode.Open,FileAccess.Read);

					return File(streamNoimg, "image/jpeg");
				}

				var stream = new FileStream(imagePath,FileMode.Open,FileAccess.Read);

				return File(stream, "image/jpg");
			}
			catch (Exception ex)
			{
				return BadRequest(ex.Message);
			}
		}


	}
}
