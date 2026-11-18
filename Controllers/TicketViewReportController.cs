using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
    public class TicketViewReportController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;

        public TicketViewReportController(ClientService clientService, IConfiguration configuration)
        {
            _clientService = clientService;
            _configuration = configuration;
        }

        public IActionResult TicketViewReport()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/Reports/TicketViewReport.cshtml");
        }

        [HttpGet]
        public JsonResult GetLoadTicketViewReportData(string clientSite, string startDate, string endDate)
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

                FileInfo[] files = directory.GetFiles($"{clientSite}_TicketSummary_*.pdf").Where(file => file.CreationTime.Date >= fromDate.Date && file.CreationTime.Date <= toDate.Date).OrderByDescending(file => file.CreationTime).ToArray();

                foreach (FileInfo file in files)
                {
                    string fileName = file.Name;

                    string date = fileName.Substring((clientSite + "_TicketSummary_").Length + 4, 4) + "/" + fileName.Substring((clientSite + "_TicketSummary_").Length + 2, 2) + "/" + fileName.Substring((clientSite + "_TicketSummary_").Length, 2);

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