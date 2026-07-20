using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using System.Data;
using System.Data.SqlClient;
using System.Diagnostics;
using System.Linq;
using System.Xml.Linq;

namespace ICMS.Controllers
{
    public class PanelDashboardController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;

        public PanelDashboardController(ClientService clientService,IConfiguration configuration)
        {
            _clientService = clientService;
            _configuration = configuration;
        }

        public IActionResult PanelDashBoard()
        {
            ViewBag.ClientList = _clientService.GetClients();
            return View("~/Views/DashBoard/PanelDashBoard.cshtml");
        }

        //[HttpGet]
        //public JsonResult GetDashboardData(string clientCode)
        //{
        //    string conStr = _configuration.GetConnectionString("CAMSConnection");

        //    using (SqlConnection con = new SqlConnection(conStr))
        //    using (SqlCommand cmd = new SqlCommand("DashBoard_Block_Count", con))
        //    {
        //        cmd.CommandType = CommandType.StoredProcedure;
        //        cmd.Parameters.AddWithValue("@Client_site", clientCode);

        //        con.Open();

        //        var result = cmd.ExecuteScalar()?.ToString();

        //        var data = result.Split('|');

        //        return Json(new
        //        {
        //            totalSites = data[0],
        //            dvrOnline = data[1],
        //            dvrOffline = data[2],
        //            criticalAlarms = data[3],
        //            branchOpenClose = data[4]
        //        });
        //    }
        //}

        



    }
}