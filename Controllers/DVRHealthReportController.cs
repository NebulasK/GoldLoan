using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;


namespace ICMS.Controllers
{
	public class DVRHealthReportController : Controller
	{
		private readonly ClientService _clientService;
		private readonly IConfiguration _configuration;
		private readonly IWebHostEnvironment _environment;

		public DVRHealthReportController( ClientService clientService, IConfiguration configuration, IWebHostEnvironment environment)
		{
			_clientService = clientService;
			_configuration = configuration;
			_environment = environment;
		}

		public IActionResult DVRHealthReport()
		{
			ViewBag.ClientList = _clientService.GetClients();
			return View("~/Views/Reports/DVRHealthReport.cshtml");
		}

		[HttpGet]
		public JsonResult GetLoadDVRHealthReportData(string clientSite, string startDate, string endDate)
		{
			var data = new List<object>();

			try
			{
				DateTime fromDate = Convert.ToDateTime(startDate);
				DateTime toDate = Convert.ToDateTime(endDate);

				//// Same logic as your old ASMX code
				//if (clientSite == "CULTFIT")
				//{
				//	clientSite = "CUREFOODS";
				//}

				string reportsPath = Path.Combine(_environment.WebRootPath, "Reports");

				//string reportsPath = Path.Combine(_environment.ContentRootPath, "Reports");

				//DirectoryInfo directory = new DirectoryInfo(reportsPath);

				//FileInfo[] files = directory
				//	.GetFiles($"{clientSite}_HealthData_*.pdf")
				//	.Where(file => file.CreationTime.Date >= fromDate.Date &&
				//				   file.CreationTime.Date <= toDate.Date)
				//	.OrderByDescending(file => file.CreationTime)
				//	.ToArray();


				if (!Directory.Exists(reportsPath))
				{
					return Json(new { error = "Reports folder not found.", path = reportsPath });
				}

				DirectoryInfo directory = new DirectoryInfo(reportsPath);

				// Get all matching PDF files
				FileInfo[] files = directory
					.GetFiles($"{clientSite}_HealthData_*.pdf")
					.OrderByDescending(f => f.CreationTime)
					.ToArray();

				// Debug
				Console.WriteLine($"Path : {reportsPath}");
				Console.WriteLine($"Pattern : {clientSite}_HealthData_*.pdf");
				Console.WriteLine($"Files Found : {files.Length}");

				foreach (FileInfo file in files)
				{
					Console.WriteLine($"{file.Name} - {file.CreationTime}");

					// Filter by CreationTime (same as your ASMX code)
					if (file.CreationTime.Date < fromDate.Date ||
						file.CreationTime.Date > toDate.Date)
					{
						continue;
					}

					string fileName = file.Name;

					string date = fileName.Substring((clientSite + "_HealthData_").Length + 4, 4) + "/" +
								  fileName.Substring((clientSite + "_HealthData_").Length + 2, 2) + "/" +
								  fileName.Substring((clientSite + "_HealthData_").Length, 2);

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
	}
}
