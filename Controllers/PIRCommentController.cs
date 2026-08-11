using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
    public class PIRCommentController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;

        public PIRCommentController(ClientService clientService, IConfiguration configuration)
        {
            _clientService = clientService;
            _configuration = configuration;
        }

        // List Page Routing
        public IActionResult PIRComment()
        {
            return View("~/Views/Configuration/PIRComment.cshtml");
        }

        // Code Page Routing
        public IActionResult PIRCommentAddEdit()
        {
            return View("~/Views/Configuration/PIRCommentAddEdit.cshtml");
        }

        // Load all PIRComment Data
        [HttpGet]
        public JsonResult GetListPIRComment()
        {
            var data = new List<object>();

            string query = @"SELECT *,(case when IsActive=1 then 'Active' else 'InActive' end) as strIsActive from PIRComments Where IsNull(IsActive,0) = 1 order by Srno";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("DVRDATAConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.CommandType = CommandType.Text;

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                SRNO = rdr["Srno"].ToString(),
                                COMMENTS = rdr["Comments"].ToString(),
                                TYPE = rdr["TYPE"].ToString(),
                                ISACTIVE = rdr["IsActive"].ToString(),
                                STRISACTIVE = rdr["strIsActive"].ToString()
                            });
                        }
                    }
                }
            }

            return Json(data);
        }

        // Load Code wise PIRComment
        [HttpGet]
        public JsonResult GetPIRCommentData(int code)
        {
            var data = new List<object>();

            string query = @"select * from PIRComments Where Srno =  @SrNo";

            using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("DVRDATAConnection")))
            {
                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.AddWithValue("@SrNo", code);

                    con.Open();

                    using (SqlDataReader rdr = cmd.ExecuteReader())
                    {
                        while (rdr.Read())
                        {
                            data.Add(new
                            {
                                SRNO = rdr["Srno"].ToString(),
                                COMMENTS = rdr["Comments"].ToString(),
                                TYPE = rdr["TYPE"].ToString(),
                                ISACTIVE = rdr["IsActive"].ToString(),
                            });
                        }
                    }
                }
            }

            return Json(data);
        }

        // Save and Update PIRComment
        [HttpPost]
        public IActionResult AddEditPIRComment(string Comments, string TYPE, string IsActive, int editUserCode)
        {
            try
            {
                string query = editUserCode == 0
                    ? "select  Comments from PIRComments where Comments=@Comments"
                    : "select  Comments from PIRComments where Comments=@Comments AND SrNo<>@SrNo";

                using (SqlConnection con = new SqlConnection(_configuration.GetConnectionString("DVRDATAConnection")))
                {
                    con.Open();

                    // Check for duplicate comment
                    using (SqlCommand cmd = new SqlCommand(query, con))
                    {
                        cmd.Parameters.AddWithValue("@Comments", Comments);
                        cmd.Parameters.AddWithValue("@SrNo", editUserCode);

                        SqlDataReader rdr = cmd.ExecuteReader();

                        if (rdr.HasRows)
                        {
                            rdr.Close();

                            return Ok(new
                            {
                                success = false,
                                message = "Comment already exists."
                            });
                        }

                        rdr.Close();
                    }

                    // Insert or Update
                    string operation = editUserCode == 0
                        ? @"INSERT INTO PIRComments (Comments, TYPE, IsActive)
                    VALUES (@Comments, @TYPE, @IsActive)"
                        : @"UPDATE PIRComments
                    SET Comments = @Comments,
                        TYPE = @TYPE,
                        IsActive = @IsActive
                    WHERE SrNo = @SrNo";

                    using (SqlCommand cmd = new SqlCommand(operation, con))
                    {
                        cmd.Parameters.AddWithValue("@Comments", Comments);
                        cmd.Parameters.AddWithValue("@TYPE", TYPE);
                        cmd.Parameters.AddWithValue("@IsActive", IsActive);

                        if (editUserCode != 0)
                        {
                            cmd.Parameters.AddWithValue("@SrNo", editUserCode);
                        }

                        int rowsAffected = cmd.ExecuteNonQuery();

                        if (rowsAffected > 0)
                        {
                            return Ok(new
                            {
                                success = true,
                                message = editUserCode == 0
                                    ? "Comment saved successfully."
                                    : "Comment updated successfully."
                            });
                        }
                        else
                        {
                            return Ok(new
                            {
                                success = false,
                                message = "No record was affected."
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
