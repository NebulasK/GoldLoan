using ICMS.Services;
using Microsoft.AspNetCore.Mvc;

namespace ICMS.Controllers
{
    public class QueryTicketController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;

        public QueryTicketController(ClientService clientService, IConfiguration configuration)
        {
            _clientService = clientService;
            _configuration = configuration;
        }
        public IActionResult QueryTicket()
        {
            ViewBag.ClientList = _clientService.GetClients();
            return View("~/Views/Views/QueryTicket.cshtml");
        }
    }
}
