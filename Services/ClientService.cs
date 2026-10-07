using ICMS.Models;
using System.Data;
using System.Data.SqlClient;

namespace ICMS.Services
{
    public class ClientService
    {
        private readonly IConfiguration _configuration;

        public ClientService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public List<ClientModel> GetClients(string userId)
        {
            List<ClientModel> list = new List<ClientModel>();

            string connStr = _configuration.GetConnectionString("CAMSConnection");

            using (SqlConnection con = new SqlConnection(connStr))
            {
                string query = @"SELECT C.SrNo, C.CLIENT_ID, C.CLIENT_NAME FROM Client_Master C LEFT JOIN MST_USER U ON U.Code = @UserId AND U.UserType = 2 WHERE U.Code IS NULL OR U.ClientCode IS NULL OR U.ClientCode = 0 OR C.SrNo = U.ClientCode ORDER BY C.CLIENT_NAME;";

                using (SqlCommand cmd = new SqlCommand(query, con))
                {
                    cmd.Parameters.Add("@UserId", SqlDbType.Int).Value = Convert.ToInt32(userId);

                    con.Open();

                    using (SqlDataReader dr = cmd.ExecuteReader())
                    {
                        while (dr.Read())
                        {
                            list.Add(new ClientModel
                            {
                                ClientCode = dr["CLIENT_ID"]?.ToString() ?? "",
                                ClientName = dr["CLIENT_NAME"]?.ToString() ?? "",
                                srno = dr["SrNo"]?.ToString() ?? ""
                            });
                        }
                    }
                }
            }

            return list;
        }
    }
}