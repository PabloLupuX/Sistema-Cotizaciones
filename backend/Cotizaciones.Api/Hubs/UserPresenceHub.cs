using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using System.Collections.Concurrent;
using System.Security.Claims;

namespace Cotizaciones.Api.Hubs
{
    [Authorize]
    public class UserPresenceHub : Hub
    {
        private static readonly ConcurrentDictionary<int, List<string>> OnlineUsers = new();

        public override async Task OnConnectedAsync()
        {
            var userIdClaim = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (int.TryParse(userIdClaim, out int userId))
            {
                OnlineUsers.AddOrUpdate(
                    userId,
                    new List<string> { Context.ConnectionId },
                    (_, connections) =>
                    {
                        lock (connections)
                        {
                            connections.Add(Context.ConnectionId);
                        }

                        return connections;
                    }
                );

                await Clients.All.SendAsync("UserStatusChanged", new
                {
                    userId,
                    isOnline = true
                });
            }

            await base.OnConnectedAsync();
        }

        public override async Task OnDisconnectedAsync(Exception? exception)
        {
            var userIdClaim = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (int.TryParse(userIdClaim, out int userId))
            {
                if (OnlineUsers.TryGetValue(userId, out var connections))
                {
                    lock (connections)
                    {
                        connections.Remove(Context.ConnectionId);

                        if (connections.Count == 0)
                        {
                            OnlineUsers.TryRemove(userId, out _);
                        }
                    }

                    if (!OnlineUsers.ContainsKey(userId))
                    {
                        await Clients.All.SendAsync("UserStatusChanged", new
                        {
                            userId,
                            isOnline = false
                        });
                    }
                }
            }

            await base.OnDisconnectedAsync(exception);
        }

        public static bool IsUserOnline(int userId)
        {
            return OnlineUsers.ContainsKey(userId);
        }

        public static async Task ForceLogoutUser(
            int userId,
            IHubContext<UserPresenceHub> hubContext
        )
        {
            if (!OnlineUsers.TryGetValue(userId, out var connections)) return;

            List<string> userConnections;

            lock (connections)
            {
                userConnections = connections.ToList();
            }

            foreach (var connectionId in userConnections)
            {
                await hubContext.Clients.Client(connectionId).SendAsync("ForceLogout");
            }
        }

        public static async Task NotifyPermissionsUpdated(
        int userId,
        IHubContext<UserPresenceHub> hubContext
    )
        {
            if (!OnlineUsers.TryGetValue(userId, out var connections)) return;

            List<string> userConnections;

            lock (connections)
            {
                userConnections = connections.ToList();
            }

            foreach (var connectionId in userConnections)
            {
                await hubContext.Clients.Client(connectionId)
                    .SendAsync("PermissionsUpdated");
            }
        }


    }
}