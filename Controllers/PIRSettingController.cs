using ICMS.Comman;
using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
    public class PIRSettingController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;

        public PIRSettingController(ClientService clientService, IConfiguration configuration)
        {
            _clientService = clientService;
            _configuration = configuration;
        }

        // List Page Routing
        public IActionResult PIRSetting()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/Configuration/PIRSetting.cshtml");
        }

        // Code Page Routing
        public IActionResult PIRSettingEdit()
        {
            string userId = HttpContext.Session.GetString("UserId");
            ViewBag.ClientList = _clientService.GetClients(userId);
            return View("~/Views/Configuration/PIRSettingEdit.cshtml");
        }

        // Load all Site Data
        [HttpGet]
        public JsonResult GetListPIRSetting()
        {
            var data = new List<object>();

            string query = @"select * from Client_Master ORDER BY SrNo";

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
                                SRNO = rdr["SrNo"].ToString(),
                                CLIENTNAME = rdr["CLIENT_NAME"].ToString(),
                                MOTIONFROMTIME = rdr["MOTION_FROM_TIME"].ToString(),
                                MOTIONTOTIME = rdr["MOTION_TO_TIME"].ToString()
                            });
                        }
                    }
                }
            }

            return Json(data);
        }

        // Load code wise data
        [HttpGet]
        public JsonResult GetCodePIRSetting(int code)
        {
            var data = new List<object>();

            string query = @"SELECT *
                     FROM Client_Master
                     WHERE SrNo = @code";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("CAMSConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@code", code);

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                SRNO = rdr["SrNo"].ToString(),
                                CLIENTNAME = rdr["CLIENT_NAME"].ToString(),
                                MOTIONFROMTIME = rdr["MOTION_FROM_TIME"].ToString(),
                                MOTIONTOTIME = rdr["MOTION_TO_TIME"].ToString()
                            });
                        }
                    }
                }
            }

            return Json(data);
        }

        // Save and Update
        [HttpPost]
        public IActionResult UpdatePIRSetting(string Code, string Timer1, string Timer2)
        {
            try
            {
                string query = @"UPDATE Client_Master
                         SET MOTION_FROM_TIME = @Timer1,
                             MOTION_TO_TIME = @Timer2
                         WHERE SrNo = @Code";

                using (SqlConnection con = new SqlConnection(
                    _configuration.GetConnectionString("CAMSConnection")))
                {
                    con.Open();

                    using (SqlCommand cmd = new SqlCommand(query, con))
                    {
                        cmd.Parameters.AddWithValue("@Timer1", Timer1);
                        cmd.Parameters.AddWithValue("@Timer2", Timer2);
                        cmd.Parameters.AddWithValue("@Code", Code);

                        int rowsAffected = cmd.ExecuteNonQuery();

                        if (rowsAffected > 0)
                        {
                            return Ok(new
                            {
                                success = true,
                                message = "Data Update Success."
                            });
                        }
                        else
                        {
                            return NotFound(new
                            {
                                success = false,
                                message = "Record not found."
                            });
                        }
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