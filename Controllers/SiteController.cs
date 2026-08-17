using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;
using static System.Runtime.InteropServices.JavaScript.JSType;
namespace ICMS.Controllers
{
	public class SiteController : Controller
	{
		private readonly ClientService _clientService;
		private readonly IConfiguration _configuration;


		public SiteController(ClientService clientService, IConfiguration configuration)
		{
			_clientService = clientService;
			_configuration = configuration;
		}

		public IActionResult Site()
		{
			ViewBag.ClientList = _clientService.GetClients();
			return View("~/Views/Configuration/Site.cshtml");
		}
		public IActionResult SiteAdd()
		{
			ViewBag.ClientList = _clientService.GetClients();
            return View("~/Views/Configuration/SiteAdd.cshtml");
        }

        [HttpGet]
		public JsonResult GetListSiteData(string clientName, string status, string multisingle)
		{
			var data = new List<object>();

			if (multisingle == "Multi")
			{
				status = $"'{status}'";
			}

			using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
			{
				using (SqlCommand cmd = new SqlCommand("GetListSiteData", con))
				{
					cmd.CommandType = CommandType.StoredProcedure;
					cmd.Parameters.AddWithValue("@Client_site", clientName);
					cmd.Parameters.AddWithValue("@Status", status);
					cmd.Parameters.AddWithValue("@MultiSingle", multisingle);

					con.Open();
					SqlDataReader rdr = cmd.ExecuteReader();
					while (rdr.Read())
					{
						data.Add(new
						{

							SrNo = rdr["srNo"].ToString(),
							ClientName = rdr["clientName"].ToString(),
							UnderMaintainance = rdr["underMaintainance"].ToString(),							
							SiteName = rdr["siteName"].ToString(),
							Branch_Code = rdr["branch_Code"].ToString(),
							Address = rdr["address"].ToString(),
							TwoWayNumber = rdr["twoWayNumber"].ToString(),
							State = rdr["state"].ToString(),
							Zone = rdr["zone"].ToString(),
							City = rdr["city"].ToString(),
							TwoWayNumber2 = rdr["twoWayNumber2"].ToString(),
							ContactName = rdr["contactName"].ToString(),
							ContactNumber = rdr["contactNumber"].ToString(),
							DVR_Model = rdr["dvR_Model"].ToString(),
							DVR_IP = rdr["dvR_IP"].ToString(),
							DVR_Pass = rdr["dvR_Pass"].ToString(),
							Panel_ID = rdr["panel_ID"].ToString(),
							EmailID = rdr["emailID"].ToString(),
							Pincode = rdr["pincode"].ToString(),
							PanelType = rdr["panelType"].ToString(),
							PanelPort = rdr["panelPort"].ToString(),
							PanelModel = rdr["panelModel"].ToString(),
							SiteID = rdr["siteID"].ToString(),
							CRACompany = rdr["craCompany"].ToString(),
							HKCompany = rdr["hkCompany"].ToString(),
							ATM1ID = rdr["atM1ID"].ToString(),
							ATM2ID = rdr["atM2ID"].ToString(),
							RouterName = rdr["routerName"].ToString(),
							RouterSrNo = rdr["routerSrNo"].ToString(),
							DVRSrNo = rdr["dvrSrNo"].ToString(),
							RouterConnNo = rdr["routerConnNo"].ToString(),
							SIMName = rdr["simName"].ToString(),
							SIMICCIDNo = rdr["simiccidNo"].ToString(),
							Customer_LiveDate = rdr["customer_LiveDate"].ToString(),
							Remark = rdr["remark"].ToString(),
							SiteID2 = rdr["siteID2"].ToString(),
							AccountNumber = rdr["accountNumber"].ToString(),
							Latitude = rdr["latitude"].ToString(),
							Longitude = rdr["longitude"].ToString(),
							Phase = rdr["phase"].ToString()
						});
					}
				}
			}

			return Json(data);
		}
	}
}

