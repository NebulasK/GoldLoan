using System.Data.SqlClient;
using Microsoft.Extensions.Configuration;

namespace ICMS.Services
{
    public class ActivityLogger
    {
        private readonly IConfiguration _configuration;
        public ActivityLogger(IConfiguration configuration)
        {
            _configuration = configuration;
        }
        public void LogActivity(int userId, int roleCode, string activityType, string controller, string action, string url, string ip, string browser)
        {
            string conStr = _configuration.GetConnectionString("CAMSConnection");

            using (SqlConnection con = new SqlConnection(conStr))
            {
                con.Open();

                string query = @"INSERT INTO User_Activity_Log (User_Id,Role_Code,Activity_Type,Controller_Name,Action_Name,Page_URL,IP_Address,Browser_Info)
                                VALUES (@User_Id,@Role_Code,@Activity_Type,@Controller_Name,@Action_Name,@Page_URL,@IP_Address,@Browser_Info)";

                SqlCommand cmd = new SqlCommand(query, con);

                cmd.Parameters.AddWithValue("@User_Id", userId);
                cmd.Parameters.AddWithValue("@Role_Code", roleCode);
                cmd.Parameters.AddWithValue("@Activity_Type", activityType);
                cmd.Parameters.AddWithValue("@Controller_Name", controller);
                cmd.Parameters.AddWithValue("@Action_Name", action);
                cmd.Parameters.AddWithValue("@Page_URL", url);
                cmd.Parameters.AddWithValue("@IP_Address", ip);
                cmd.Parameters.AddWithValue("@Browser_Info", browser);


                cmd.ExecuteNonQuery();

            }

        }
    }
}