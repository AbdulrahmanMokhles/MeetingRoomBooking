using Core.DTOs;
using Core.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class RoomsController(IRoom room, IBooking booking) : ControllerBase
    {
        [HttpGet]
        public async Task<IActionResult> GetRoomsList(CancellationToken cancellationToken)
        {
            var rooms = await room.GetRoomsList(cancellationToken);
            return Ok(rooms);
        }

        //GET /api/rooms/{id}/bookings?date= Bookings for a room on a given day, ordered by start time
        [HttpGet("{id}/bookings")]
        public async Task<IActionResult> GetBookingsForRoomAsync([FromRoute] int id, [FromQuery] DateTime? date, CancellationToken cancellationToken)
        {
            if (date is null)
            {
                return BadRequest(new ApiError("A date query parameter is required (YYYY-MM-DD)."));
            }

            var result = await booking.GetRoomBookingsAsync(id, date.Value, cancellationToken);

            if (!result.Success)
            {
                return StatusCode(
                    (int)result.StatusCode,
                    new ApiError(result.Message ?? "The request is invalid."));
            }

            return StatusCode((int)result.StatusCode, result.Data);
        }
    }
}
