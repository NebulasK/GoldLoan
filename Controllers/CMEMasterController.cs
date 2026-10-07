using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
    public class CMEMasterController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;

        public CMEMasterController(ClientService clientService, IConfiguration configuration)
        {
            _clientService = clientService;
            _configuration = configuration;
        }

        // List Page Routing
        public IActionResult CMEMaster()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/Configuration/CMEMaster.cshtml");
        }

        [HttpGet]
        public JsonResult CMEIP(string clientId)
        {
            var data = new List<object>();

            string query = @"select PC_Name,IP_Address,Client_Name,ADPIR from CMEIPMaster where Client_Name =  @ClientId order by PC_Name asc";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@ClientId", clientId);

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                PCNAME = rdr["PC_Name"].ToString(),
                                IPADDRESS = rdr["IP_Address"].ToString(),
                                CLIENTNAME = rdr["Client_Name"].ToString(),
                                ADPIR = rdr["ADPIR"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }

        [HttpGet]
        public JsonResult IPAddressDetails(string clientId)
        {
            var data = new List<object>();

            string query = @"SELECT distinct Client_Name,ClientWorkstationIPs = STUFF((SELECT N'|' + ClientWorkstationIPs ,PC_Name FROM (select ClientWorkstationIPs,CMEIPMaster.Client_Name as Client,PC_Name from CMEIPMaster inner join Client_Master on Client_Master.CLIENT_NAME=CMEIPMaster.Client_Name where CMEIPMaster.Client_Name=@ClientId)t FOR XML PATH(''), TYPE).value(N'./text()[1]', N'nvarchar(max)'), 1, 1, N'')from CMEIPMaster where CMEIPMaster.Client_Name= @ClientId";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@ClientId", clientId);

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                CLIENTNAME = rdr["Client_Name"].ToString(),
                                CLIENTWORKSTATIONIPS = rdr["ClientWorkstationIPs"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }

        [HttpGet]
        public JsonResult PIRIPAddressDetails(string clientId)
        {
            var data = new List<object>();

            string query = @"SELECT distinct Client_Name,ClientWorkstationIPs = STUFF((SELECT N'|' + ClientMotionIps ,PC_Name FROM (select ClientMotionIps,CMEIPMaster.Client_Name as Client,PC_Name from CMEIPMaster inner join Client_Master on Client_Master.CLIENT_NAME=CMEIPMaster.Client_Name where CMEIPMaster.Client_Name=@ClientId)t FOR XML PATH(''), TYPE).value(N'./text()[1]', N'nvarchar(max)'), 1, 1, N'')from CMEIPMaster where CMEIPMaster.Client_Name= @ClientId";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@ClientId", clientId);

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                CLIENTNAME = rdr["Client_Name"].ToString(),
                                CLIENTWORKSTATIONIPS = rdr["ClientWorkstationIPs"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }

        [HttpGet]
        public JsonResult SupervisorIPAddressDetails()
        {
            var data = new List<object>();

            string query = @"SELECT distinct Client_Name,ClientWorkstationIPs = STUFF((SELECT N'|' + SupervisorIP ,PC_Name FROM (select SupervisorIP,CMEIPMaster.Client_Name as Client,PC_Name from CMEIPMaster inner join Client_Master on Client_Master.CLIENT_NAME=CMEIPMaster.Client_Name)t FOR XML PATH(''), TYPE).value(N'./text()[1]', N'nvarchar(max)'), 1, 1, N'')from CMEIPMaster where CMEIPMaster.Client_Name= 'All'";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                CLIENTNAME = rdr["Client_Name"].ToString(),
                                CLIENTWORKSTATIONIPS = rdr["ClientWorkstationIPs"].ToString()
                            });
                        }
                    }
                }
            }
            return Json(data);
        }

        // Update CME Master
        [HttpPost]
        public IActionResult UpdateCMEMaster(string ClientId, string ipaddress, string Status)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(ClientId))
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "ClientId is required."
                    });
                }

                if (string.IsNullOrWhiteSpace(ipaddress))
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "IP address is required."
                    });
                }

                if (string.IsNullOrWhiteSpace(Status))
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Status is required."
                    });
                }

                string columnName;

                switch (Status.Trim().ToUpperInvariant())
                {
                    case "AD":
                        columnName = @"UPDATE Client_Master SET ClientWorkstationIPs = @ipaddress WHERE Client_Name = @ClientId";
                        break;

                    case "PIR":
                        columnName = @"UPDATE Client_Master SET ClientMotionIps = @ipaddress WHERE Client_Name = @ClientId";
                        break;

                    case "SUPERVISOR":
                        columnName = @"UPDATE Client_Master SET SupervisorIP = @ipaddress";
                        break;

                    default:
                        return BadRequest(new
                        {
                            success = false,
                            message = "Invalid status."
                        });
                }

                string query = columnName;

                using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
                {
                    con.Open();

                    using (SqlCommand cmd = new SqlCommand(query, con))
                    {
                        cmd.Parameters.Add("@ClientId", SqlDbType.VarChar, 200).Value = ClientId.Trim();

                        cmd.Parameters.Add("@ipaddress", SqlDbType.VarChar, 500).Value = ipaddress.Trim();

                        int rowsAffected = cmd.ExecuteNonQuery();

                        if (rowsAffected > 0)
                        {
                            return Ok(new
                            {
                                success = true,
                                message = "CME updated successfully."
                            });
                        }

                        return Ok(new
                        {
                            success = false,
                            message = "No record was affected."
                        });
                    }
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }
    }
}
