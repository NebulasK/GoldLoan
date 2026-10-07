using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
	public class DVRCameraReportController : Controller
	{
		private readonly ClientService _clientService;
		private readonly IConfiguration _configuration;

		public DVRCameraReportController(ClientService clientService, IConfiguration configuration)
		{
			_clientService = clientService;
			_configuration = configuration;
		}
		public IActionResult DVRCameraReport()
		{
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
			return View("~/Views/Reports/DVRCameraReport.cshtml");
		}

		//[HttpGet]
		//public JsonResult GetLoadDVRCameraReportData(string clientSite, string startDate, string endDate)
		//{
		//	var data = new List<object>();
		//	try
		//	{
		//		DateTime fromDate = Convert.ToDateTime(startDate);
		//		DateTime toDate = Convert.ToDateTime(endDate);
		//		string reportsPath = _configuration["Reports:AllReports"];

		//		if (!Directory.Exists(reportsPath))
		//		{
		//			return Json(new
		//			{
		//				error = "Reports folder not found.",
		//				path = reportsPath
		//			});
		//		}
		//		DirectoryInfo directory = new DirectoryInfo(reportsPath);

		//		FileInfo[] files = directory.GetFiles($"{clientSite}_DVRCamera_*.xls").Where(file => file.CreationTime.Date >= fromDate.Date &&
		//						   file.CreationTime.Date <= toDate.Date).OrderByDescending(file => file.CreationTime).ToArray();

		//		foreach (FileInfo file in files)
		//		{
		//			string fileName = file.Name;

		//			string date = fileName.Substring((clientSite + "_DVRCamera_").Length + 4, 4) + "/" + fileName.Substring((clientSite + "_DVRCamera_").Length + 2, 2) + "/" + fileName.Substring((clientSite + "_DVRCamera_").Length, 2);

		//			data.Add(new
		//			{
		//				PDFName = fileName,
		//				Date = date
		//			});
		//		}
		//	}
		//	catch (Exception ex)
		//	{
		//		return Json(new
		//		{
		//			error = ex.Message
		//		});
		//	}

		//	return Json(data);
		//}

		[HttpGet]
		public JsonResult GetLoadDVRCameraReportData(string clientSite, string startDate, string endDate)
		{
			var data = new List<object>();

			try
			{
				DateTime fromDate = Convert.ToDateTime(startDate);
				DateTime toDate = Convert.ToDateTime(endDate);
				string reportsPath = _configuration["Reports:AllReports"];

				if (!Directory.Exists(reportsPath))
				{
					return Json(new
					{
						error = "Reports folder not found.",
						path = reportsPath
					});
				}

				DirectoryInfo directory = new DirectoryInfo(reportsPath);

				FileInfo[] files;

				if (clientSite == "All")
				{
					files = directory.GetFiles("*_DVRCamera_*.xls").Where(file => file.CreationTime.Date >= fromDate.Date && file.CreationTime.Date <= toDate.Date)
						.OrderByDescending(file => file.CreationTime).ToArray();
				}
				else
				{
					files = directory.GetFiles($"{clientSite}_DVRCamera_*.xls").Where(file => file.CreationTime.Date >= fromDate.Date && file.CreationTime.Date <= toDate.Date)
						.OrderByDescending(file => file.CreationTime).ToArray();
				}

				foreach (FileInfo file in files)
				{
					string fileName = file.Name;

					string siteName = clientSite == "All"
						? fileName.Substring(0, fileName.IndexOf("_DVRCamera_")): clientSite;

					string date = fileName.Substring((siteName + "_DVRCamera_").Length + 4, 2) + "/" + fileName.Substring((siteName + "_DVRCamera_").Length + 2, 2) + "/" + fileName.Substring((siteName + "_DVRCamera_").Length, 2);

					data.Add(new
					{
						PDFName = fileName,
						Date = date
					});
				}
			}
			catch (Exception ex)
			{
				return Json(new
				{
					error = ex.Message
				});
			}

			return Json(data);
		}

		[HttpGet]
		public IActionResult Download(string fileName)
		{
			string reportsPath = _configuration["Reports:AllReports"];
			string filePath = Path.Combine(reportsPath, fileName);

			if (!System.IO.File.Exists(filePath))
			{
				return NotFound();
			}

			byte[] fileBytes = System.IO.File.ReadAllBytes(filePath);

			return File(fileBytes, "application/pdf", fileName);
		}




	}
}
