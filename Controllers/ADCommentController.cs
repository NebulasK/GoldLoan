using ICMS.Services;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Data.SqlClient;

namespace ICMS.Controllers
{
    public class ADCommentController : Controller
    {
        private readonly ClientService _clientService;
        private readonly IConfiguration _configuration;

        public ADCommentController(ClientService clientService, IConfiguration configuration)
        {
            _clientService = clientService;
            _configuration = configuration;
        }

        // List Page Routing
        public IActionResult ADComment()
        {
            return View("~/Views/Configuration/ADComment.cshtml");
        }

        // Code Page Routing
        public IActionResult ADCommentAddEdit()
        {
            return View("~/Views/Configuration/ADCommentAddEdit.cshtml");
        }

        // Load all ADComment Data
        [HttpGet]
        public JsonResult GetListADComment()
        {
            var data = new List<object>();

            string query = @"SELECT *,(case when IsActive=1 then 'Active' else 'InActive' end) as strIsActive from ADComments Where IsNull(IsActive,0) = 1 order by Srno";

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

        // Load Code wise ADComment
        [HttpGet]
        public JsonResult GetADCommentData(int code)
        {
            var data = new List<object>();

            string query = @"SELECT *
                    FROM ADComments
                    WHERE SrNo = @SrNo";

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

        // Save and Update ADComment
        [HttpPost]
        public IActionResult AddEditADComment(string Comments, string TYPE, string IsActive, int editUserCode)
        {
            try
            {
                string query = editUserCode == 0
                    ? "SELECT Comments FROM ADComments WHERE Comments=@Comments"
                    : "SELECT Comments FROM ADComments WHERE Comments=@Comments AND SrNo<>@SrNo";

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
                        ? @"INSERT INTO ADComments (Comments, TYPE, IsActive)
                    VALUES (@Comments, @TYPE, @IsActive)"
                        : @"UPDATE ADComments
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
