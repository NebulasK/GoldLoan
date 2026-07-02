using ICMS.Models;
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

        public List<ClientModel> GetClients()
        {
            List<ClientModel> list = new List<ClientModel>();

            string connStr = _configuration.GetConnectionString("CAMSConnection");

            using (SqlConnection con = new SqlConnection(connStr))
            {
                string query = @"
                    SELECT CLIENT_ID,CLIENT_NAME
                    FROM Client_Master
                    ORDER BY Client_Name";

                SqlCommand cmd = new SqlCommand(query, con);
                con.Open();

                SqlDataReader dr = cmd.ExecuteReader();

                while (dr.Read())
                {
                    list.Add(new ClientModel
                    {
                        ClientCode = dr["CLIENT_NAME"].ToString(),
                        ClientName = dr["CLIENT_NAME"].ToString()
                    });
                }
            }

            return list;
        }
    }
}