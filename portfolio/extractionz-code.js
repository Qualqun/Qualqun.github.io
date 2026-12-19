// Full listings from FR/extractionz.html, in their original order.
const listings = [
  String.raw`public struct FlagComponent : IComponentData
{
    public Entity owner;
    public float3 position;
    public quaternion rotation;
    public bool isTake;
}

public struct FlagRPC : IRpcCommand
{
    public bool isTaken;
}
public struct FlagOwnerRPC : IRpcCommand
{
    public Entity flagOwner;
}

public struct FlagPositionRPC : IRpcCommand
{
    public Vector3 position;
    public quaternion rotation;
    public Entity oldOwner;
}



[WorldSystemFilter(WorldSystemFilterFlags.ServerSimulation)]
partial struct FlagSystem : ISystem
{

    public void OnCreate(ref SystemState state)
    {
        //Flag Creation
        EntityCommandBuffer ecb = new EntityCommandBuffer(Allocator.Temp);
        Entity flagEntity = ecb.CreateEntity();

        ecb.AddComponent(flagEntity, new FlagComponent
        {
            owner = Entity.Null,
            isTake = false
        });

        ecb.Playback(state.EntityManager);
        ecb.Dispose();

        state.RequireForUpdate<FlagComponent>();
    }

    public void OnUpdate(ref SystemState state)
    {
        if (SystemAPI.TryGetSingleton<FlagComponent>(out _))
        {
            EntityCommandBuffer ecb = new EntityCommandBuffer(Allocator.Temp);
            Entity flagEntity = SystemAPI.GetSingletonEntity<FlagComponent>();
            FlagComponent flagComponent = state.EntityManager.GetComponentData<FlagComponent>(flagEntity);



            foreach (var (flagRPC, rpcCommandRequest, entityRpc) in SystemAPI.Query<RefRO<FlagRPC>, RefRO<ReceiveRpcCommandRequest>>().WithEntityAccess())
            {
                if (flagComponent.isTake != flagRPC.ValueRO.isTaken)
                {
                    flagComponent.isTake = flagRPC.ValueRO.isTaken;

                    if (flagComponent.isTake)
                    {
                        // take flag
                        Entity rpcGetFlag = ecb.CreateEntity();

                        foreach (var (ghostOwner, player) in SystemAPI.Query<RefRO<GhostOwner>>().WithAll<PlayerSyncedData>().WithEntityAccess())
                        {
                            NetworkId playerTakerId = state.EntityManager.GetComponentData<NetworkId>(rpcCommandRequest.ValueRO.SourceConnection);

                            if (ghostOwner.ValueRO.NetworkId == playerTakerId.Value)
                            {
                                flagComponent.owner = player;
                                ecb.AddComponent(rpcGetFlag, new FlagOwnerRPC { flagOwner = player });
                            }
                        }

                        ecb.AddComponent(rpcGetFlag, new SendRpcCommandRequest());

                    }
                    else
                    {
                        //Drop flag
                        NetworkId playerCommand = state.EntityManager.GetComponentData<NetworkId>(rpcCommandRequest.ValueRO.SourceConnection);
                        GhostOwner flagOwner = state.EntityManager.GetComponentData<GhostOwner>(flagComponent.owner);

                        if (playerCommand.Value == flagOwner.NetworkId)
                        {
                            Entity rpcDropFlag = ecb.CreateEntity();

                            ecb.AddComponent(rpcDropFlag, new FlagPositionRPC
                            {
                                position = flagComponent.position,
                                rotation = flagComponent.rotation,
                            });

                            ecb.AddComponent(rpcDropFlag, new SendRpcCommandRequest());


                            flagComponent.owner = Entity.Null;
                        }
                        else
                        {
                            flagComponent.isTake = !flagRPC.ValueRO.isTaken;
                        }
                    }
                }

                SystemAPI.SetSingleton<FlagComponent>(flagComponent);
                ecb.DestroyEntity(entityRpc);
            }

            if (flagComponent.owner != Entity.Null && flagComponent.isTake)
            {
                LocalTransform playerTransform = state.EntityManager.GetComponentData<LocalTransform>(flagComponent.owner);

                flagComponent.position = playerTransform.Position;
                flagComponent.rotation = playerTransform.Rotation;
                SystemAPI.SetSingleton<FlagComponent>(flagComponent);
            }

            ecb.Playback(state.EntityManager);
            ecb.Dispose();
        }
    }
}`,
  String.raw`[UnityEngine.Scripting.Preserve]
public class Bootstrap : ClientServerBootstrap
{
    //bootstrap no longer manages the connection refer to the NetworkConnectionystem
    public override bool Initialize(string defaultWorldName)
    {
        PlayType requestedPlayType = RequestedPlayType;

        if (!DetermineIfBootstrappingEnabled())
        {
            return false;
        }

        if (requestedPlayType != PlayType.Client)
        {
            CreateServerWorld("MainServerWorld");
        }

        if (requestedPlayType != PlayType.Server)
        {
            CreateClientWorld("ClientWorld");
            AutomaticThinClientWorldsUtility.BootstrapThinClientWorlds();
        }

        return true;
    }

}

`,
  String.raw`[WorldSystemFilter(WorldSystemFilterFlags.ServerSimulation)]
public partial class NetworkConnectionServerSystem : SystemBase
{
    private ushort mainServPort = 7979;
    private ushort nextServPort;

    private List<WorldInfo> allServWorlds = new List<WorldInfo>();

    bool isInitialized = false;
    protected override void OnCreate()
    {

        if (World.Name == "MainServerWorld")
        {
            nextServPort = mainServPort;
            nextServPort++;
        }
        else
        {
            isInitialized = true;
        }

        base.OnCreate();
    }

    protected override void OnUpdate()
    {
        if (!isInitialized)
        {
            NetworkStreamDriver driver = SystemAPI.GetSingleton<NetworkStreamDriver>();

#if UNITY_EDITOR
            driver.Listen(NetworkEndpoint.Parse("127.0.0.1", mainServPort));
#else
            driver.Listen(NetworkEndpoint.Parse("51.210.104.120", mainServPort));
#endif

            isInitialized = true;

            Debug.Log("[MAIN SERVER] LISTEN");
        }
        else if (World.Name == "MainServerWorld")
        {
            EntityCommandBuffer ecb = new EntityCommandBuffer(Allocator.Temp);

            foreach (var (rpc, receiveCommand, entityRpc) in SystemAPI.Query<RefRO<CreateOrJoinNewServerWorld>, RefRO<ReceiveRpcCommandRequest>>().WithEntityAccess())
            {
                Entity rpcToClient = ecb.CreateEntity();

                bool worldExist = false;
                ushort port = nextServPort;

                Debug.Log("[NetworkConnectionServerSystem::Update] - Receive rpc create world");

                if (rpc.ValueRO.sessionId != "Tutorial")
                {
                    foreach (WorldInfo world in allServWorlds)
                    {
                        if (world.sessionId == rpc.ValueRO.sessionId)
                        {
                            worldExist = true;
                            port = world.port;
                        }
                    }
                }

                if (!worldExist)
                {
                    WorldInfo newWorld = new WorldInfo();

                    newWorld.port = nextServPort;
                    newWorld.sessionId = rpc.ValueRO.sessionId;

                    CreateServerSession(newWorld.port);

                    allServWorlds.Add(newWorld);
                    nextServPort++;
                }

                ecb.AddComponent(rpcToClient, new InfoPortConnection { connexionPort = port });
                ecb.AddComponent(rpcToClient, new SendRpcCommandRequest { TargetConnection = receiveCommand.ValueRO.SourceConnection });

                ecb.DestroyEntity(entityRpc);
            }

            ecb.Playback(EntityManager);
            ecb.Dispose();
        }
    }


    private World CreateServerSession(ushort port)
    {
        World servWorld = ClientServerBootstrap.CreateServerWorld("ServerWorld " + allServWorlds.Count);
        ServerSessionSystem sessionSystem = servWorld.GetExistingSystemManaged<ServerSessionSystem>();

        sessionSystem.sessionPort = port;

        Debug.Log("Create a new world port " + port);

        return servWorld;
    }

}`,
  String.raw`#if !UNITY_SERVER
[WorldSystemFilter(WorldSystemFilterFlags.ClientSimulation)]
public partial class ClientConnectionSystem : SystemBase
{
    public static ushort sessionPort;
    private ushort mainServPort = 7979;

    bool isInitialized = false;
    bool test = true;

    float timerTimeout = 10f;
    float timeTimeout = 10f;

    protected override void OnUpdate()
    {
        if (!isInitialized)
        {
            NetworkStreamDriver driver = SystemAPI.GetSingleton<NetworkStreamDriver>();

#if UNITY_EDITOR
            driver.Connect(EntityManager, NetworkEndpoint.Parse("127.0.0.1", mainServPort));
#else
            driver.Connect(EntityManager, NetworkEndpoint.Parse("51.210.104.120", mainServPort));
#endif
            sessionPort = mainServPort;

            isInitialized = true;
        }
        else
        {
            if (!SystemAPI.TryGetSingleton<NetworkStreamConnection>(out _))
            {
                NetworkStreamDriver driver = SystemAPI.GetSingleton<NetworkStreamDriver>();
#if UNITY_EDITOR
                driver.Connect(EntityManager, NetworkEndpoint.Parse("127.0.0.1", sessionPort));
#else
                driver.Connect(EntityManager, NetworkEndpoint.Parse("51.210.104.120", sessionPort));
#endif
                Debug.LogError("[ClientConnectionSystem::Update] - NetworkStreamConnection entity not found try to reconect port " + sessionPort);
                Game.Instance.connected = false;
            }
            else if (!SystemAPI.TryGetSingleton<NetworkId>(out _))
            {
                Debug.LogWarning("[ClientConnectionSystem::Update] - NetworkId entity not found time out in " + timerTimeout);
                timerTimeout -= SystemAPI.Time.DeltaTime;

                if (timerTimeout < 0)
                {
                    EntityCommandBuffer ecb = new EntityCommandBuffer(Allocator.Temp);
                    Entity connectionEntity = SystemAPI.GetSingletonEntity<NetworkStreamConnection>();

                    ecb.AddComponent<NetworkStreamRequestDisconnect>(connectionEntity);
                    timerTimeout = timeTimeout;

                    ecb.Playback(EntityManager);
                    ecb.Dispose();
                }

                Game.Instance.connected = false;
            }
            else
            {
                EntityCommandBuffer ecb = new EntityCommandBuffer(Allocator.Temp);
                bool hasConnection = EntityManager.CreateEntityQuery(typeof(NetworkStreamInGame)).CalculateEntityCount() > 0;
                //automatic go in game
                if (mainServPort != sessionPort && !hasConnection)
                {
                    Entity connectionEntity = SystemAPI.GetSingletonEntity<NetworkStreamConnection>();
                    Entity rpcEntity = ecb.CreateEntity();

                    ecb.AddComponent<NetworkStreamInGame>(connectionEntity);

                    ecb.AddComponent(rpcEntity, new InGameStateRequest());
                    ecb.AddComponent(rpcEntity, new SendRpcCommandRequest());
                    Game.Instance.connected = true;

                }

                foreach (var (rpc, entityRpc) in SystemAPI.Query<RefRO<InfoPortConnection>>().WithAll<ReceiveRpcCommandRequest>().WithEntityAccess())
                {
                    Entity connectionEntity = SystemAPI.GetSingletonEntity<NetworkStreamConnection>();

                    ecb.AddComponent<NetworkStreamRequestDisconnect>(connectionEntity);
                    sessionPort = rpc.ValueRO.connexionPort;

                    ecb.DestroyEntity(entityRpc);
                }

                if (Game.Instance.connectMainServ)
                {
                    Entity connectionEntity = SystemAPI.GetSingletonEntity<NetworkStreamConnection>();

                    Game.Instance.teamWin = -1;
                    Game.Instance.connectMainServ = false;
                    Game.Instance.playerTeam = 0;

                    Game.Instance.flagOwner = null;
                    Game.Instance.playerList.Clear();

                    sessionPort = mainServPort;
                    ecb.AddComponent<NetworkStreamRequestDisconnect>(connectionEntity);
                }
                timerTimeout = timeTimeout;

                ecb.Playback(EntityManager);
                ecb.Dispose();
            }
        }
    }

}
#endif`,
  String.raw`[WorldSystemFilter(WorldSystemFilterFlags.ServerSimulation)]
public partial class ServerSessionSystem : SystemBase
{
    public ushort sessionPort;
    bool isInitialized = false;
    protected override void OnUpdate()
    {
        if (!isInitialized && sessionPort != 0 && World.Name != "MainServerWorld")
        {
            NetworkStreamDriver driver = SystemAPI.GetSingleton<NetworkStreamDriver>();

#if UNITY_EDITOR
            driver.Listen(NetworkEndpoint.Parse("127.0.0.1", sessionPort));
#else
            driver.Listen(NetworkEndpoint.Parse("51.210.104.120", sessionPort));
#endif

            isInitialized = true;

            //GUID Server sub scene
            var sceneGuid = new Unity.Entities.Hash128("3ff0f8acaa208c34aa2308dd8ea7a45f");

            // Load subscene (asynchrone)
            SceneSystem.LoadSceneAsync(World.Unmanaged, sceneGuid, new SceneSystem.LoadParameters
            {
                AutoLoad = true
            });
        }
    }
}`,
  String.raw`struct WorldInfo
{
    public FixedString128Bytes sessionId;
    public ushort port;
}

public struct CreateOrJoinNewServerWorld : IRpcCommand
{
    public FixedString128Bytes sessionId;
}

public struct InfoPortConnection : IRpcCommand
{
    public ushort connexionPort;
}
`
];
