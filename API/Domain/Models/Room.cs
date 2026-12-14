using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Domain.Models
{
    //Id, Name, Capacity, Floor
    public class Room : BaseClass
    {
        public string Name { get; set; }
        public int Capacity { get; set; }
        public int Floor { get; set; }
    }
}
