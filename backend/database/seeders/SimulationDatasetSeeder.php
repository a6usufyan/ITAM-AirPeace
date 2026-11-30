<?php

namespace Database\Seeders;

use App\Models\ActivityLog;
use App\Models\Asset;
use App\Models\AssetAssignment;
use App\Models\AssetCategory;
use App\Models\AssetRequest;
use App\Models\Department;
use App\Models\MaintenanceLog;
use App\Models\MaintenanceRequest;
use App\Models\MissingAssetReport;
use App\Models\Role;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * Seeds a large, realistic simulation dataset for Air Peace ITAM:
 * - 4 departments: GroundOps, IT, Flight Ops, Accounting
 * - 48 employees (12 per department) across Admin, Department Officer, and Staff roles
 * - 120 IT assets (30 per department) across all 9 IT asset categories
 * - 72 active assignments + 36 historical returned assignments
 * - 24 maintenance requests + official maintenance logs
 * - 16 asset requests (new asset & replacement)
 * - 8 missing asset incident reports
 * - 32 activity audit logs
 */
class SimulationDatasetSeeder extends Seeder
{
    public function run(): void
    {
        $passwordHash = Hash::make('password123');
        $now = Carbon::now();

        // 1. Ensure roles & categories exist
        $roles = Role::all()->keyBy('name');
        $categories = AssetCategory::all()->keyBy('name');

        $adminRoleId = $roles['Admin']->id;
        $officerRoleId = $roles['Department Officer']->id;
        $staffRoleId = $roles['Staff']->id;

        // 2. Create the 4 simulated departments
        $departmentSpecs = [
            [
                'name' => 'GroundOps',
                'code' => 'GOPS',
                'description' => 'Ground Operations, ramp coordination, check-in counters, and baggage handling IT infrastructure.',
            ],
            [
                'name' => 'IT',
                'code' => 'IT',
                'description' => 'Information Technology enterprise systems, network operations, service desk, and asset governance.',
            ],
            [
                'name' => 'Flight Ops',
                'code' => 'FOPS',
                'description' => 'Flight Operations dispatch, crew scheduling, Electronic Flight Bag (EFB) devices, and OCC workstations.',
            ],
            [
                'name' => 'Accounting',
                'code' => 'ACCT',
                'description' => 'Revenue accounting, corporate finance, payroll, audit, and treasury IT workstations.',
            ],
        ];

        $departments = [];
        foreach ($departmentSpecs as $spec) {
            $departments[$spec['name']] = Department::updateOrCreate(
                ['code' => $spec['code']],
                [
                    'name' => $spec['name'],
                    'description' => $spec['description'],
                ]
            );
        }

        // 3. Create 48 employees (12 per department)
        $employeeDirectory = [
            'GroundOps' => [
                ['name' => 'Tunde Adeyemi', 'email' => 'officer.groundops@airpeace.demo', 'role' => $officerRoleId, 'active' => true],
                ['name' => 'Emeka Nwosu', 'email' => 'staff.groundops@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Bola Ogunbiyi', 'email' => 'bola.ogunbiyi@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Ifeanyi Okonkwo', 'email' => 'ifeanyi.okonkwo@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Sadiq Abdullahi', 'email' => 'sadiq.abdullahi@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Chiamaka Obi', 'email' => 'chiamaka.obi@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Segun Balogun', 'email' => 'segun.balogun@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Uchechi Nnaji', 'email' => 'uchechi.nnaji@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Yusuf Danjuma', 'email' => 'yusuf.danjuma@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Nkechi Ezeanya', 'email' => 'nkechi.ezeanya@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Femi Afolabi', 'email' => 'femi.afolabi@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Blessing Udoh', 'email' => 'blessing.udoh@airpeace.demo', 'role' => $staffRoleId, 'active' => false],
            ],
            'IT' => [
                ['name' => 'Chinedu Okafor', 'email' => 'admin@airpeace.demo', 'role' => $adminRoleId, 'active' => true],
                ['name' => 'Aisha Bello', 'email' => 'aisha.bello@airpeace.demo', 'role' => $adminRoleId, 'active' => true],
                ['name' => 'Ngozi Eze', 'email' => 'officer.it@airpeace.demo', 'role' => $officerRoleId, 'active' => true],
                ['name' => 'Zainab Yusuf', 'email' => 'staff.it@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Oluwaseun Dada', 'email' => 'oluwaseun.dada@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Kalu Agwu', 'email' => 'kalu.agwu@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Hauwa Garba', 'email' => 'hauwa.garba@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Victor Bassey', 'email' => 'victor.bassey@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Tope Akinola', 'email' => 'tope.akinola@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Ebere Chukwu', 'email' => 'ebere.chukwu@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Musa Shehu', 'email' => 'musa.shehu@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Rukayat Lawal', 'email' => 'rukayat.lawal@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
            ],
            'Flight Ops' => [
                ['name' => 'Ibrahim Musa', 'email' => 'officer.flightops@airpeace.demo', 'role' => $officerRoleId, 'active' => true],
                ['name' => 'Damilola Ogunleye', 'email' => 'staff.flightops@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Obinna Agu', 'email' => 'obinna.agu@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Fatima Sani', 'email' => 'fatima.sani@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Gbenga Oyedele', 'email' => 'gbenga.oyedele@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Amaka Nwachukwu', 'email' => 'amaka.nwachukwu@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Babatunde Kolawole', 'email' => 'babatunde.kolawole@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Hadiza Umar', 'email' => 'hadiza.umar@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Chukwuma Ibe', 'email' => 'chukwuma.ibe@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Sola Adebanjo', 'email' => 'sola.adebanjo@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Efe Omoregie', 'email' => 'efe.omoregie@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Nnamdi Orji', 'email' => 'nnamdi.orji@airpeace.demo', 'role' => $staffRoleId, 'active' => false],
            ],
            'Accounting' => [
                ['name' => 'Funke Cole', 'email' => 'officer.accounting@airpeace.demo', 'role' => $officerRoleId, 'active' => true],
                ['name' => 'Kelechi Uche', 'email' => 'staff.accounting@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Adebayo Ojo', 'email' => 'adebayo.ojo@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Mariam Aliyu', 'email' => 'mariam.aliyu@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Onyeka Madu', 'email' => 'onyeka.madu@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Yemi Oladipo', 'email' => 'yemi.oladipo@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Umar Farouk', 'email' => 'umar.farouk@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Ijeoma Anozie', 'email' => 'ijeoma.anozie@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Wale Shittu', 'email' => 'wale.shittu@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Precious Ekpo', 'email' => 'precious.ekpo@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Tajudeen Rasaq', 'email' => 'tajudeen.rasaq@airpeace.demo', 'role' => $staffRoleId, 'active' => true],
                ['name' => 'Chidinma Opara', 'email' => 'chidinma.opara@airpeace.demo', 'role' => $staffRoleId, 'active' => false],
            ],
        ];

        $usersByDept = [];
        $officersByDept = [];
        $primaryAdmin = null;
        $secondaryAdmin = null;

        foreach ($employeeDirectory as $deptName => $people) {
            $dept = $departments[$deptName];
            $usersByDept[$deptName] = [];

            foreach ($people as $idx => $person) {
                $empNum = sprintf('APL-%s-%03d', $dept->code, $idx + 1);

                $user = User::updateOrCreate(
                    ['email' => $person['email']],
                    [
                        'name' => $person['name'],
                        'password' => $passwordHash,
                        'role_id' => $person['role'],
                        'department_id' => $dept->id,
                        'employee_number' => $empNum,
                        'is_active' => $person['active'],
                    ]
                );

                $usersByDept[$deptName][] = $user;

                if ($person['role'] === $officerRoleId) {
                    $officersByDept[$deptName] = $user;
                }
                if ($person['email'] === 'admin@airpeace.demo') {
                    $primaryAdmin = $user;
                }
                if ($person['email'] === 'aisha.bello@airpeace.demo') {
                    $secondaryAdmin = $user;
                }
            }
        }

        // 4. Hardware catalog for generating 120 realistic IT assets (30 per department)
        $catalog = [
            ['category' => 'Laptops', 'name' => 'Dell Latitude 5440', 'manufacturer' => 'Dell', 'brand' => 'Dell', 'model' => 'Latitude 5440'],
            ['category' => 'Laptops', 'name' => 'HP EliteBook 840 G10', 'manufacturer' => 'HP Inc.', 'brand' => 'HP', 'model' => 'EliteBook 840 G10'],
            ['category' => 'Laptops', 'name' => 'Lenovo ThinkPad T14 Gen 4', 'manufacturer' => 'Lenovo', 'brand' => 'Lenovo', 'model' => 'ThinkPad T14 G4'],
            ['category' => 'Laptops', 'name' => 'Apple MacBook Pro 14 M3', 'manufacturer' => 'Apple', 'brand' => 'Apple', 'model' => 'MacBook Pro 14'],
            ['category' => 'Desktop Computers', 'name' => 'Dell OptiPlex 7010 SFF', 'manufacturer' => 'Dell', 'brand' => 'Dell', 'model' => 'OptiPlex 7010'],
            ['category' => 'Desktop Computers', 'name' => 'HP ProDesk 400 G9', 'manufacturer' => 'HP Inc.', 'brand' => 'HP', 'model' => 'ProDesk 400 G9'],
            ['category' => 'Desktop Computers', 'name' => 'Lenovo ThinkCentre M70q', 'manufacturer' => 'Lenovo', 'brand' => 'Lenovo', 'model' => 'ThinkCentre M70q'],
            ['category' => 'Monitors', 'name' => 'Dell UltraSharp U2723QE 27"', 'manufacturer' => 'Dell', 'brand' => 'Dell', 'model' => 'U2723QE'],
            ['category' => 'Monitors', 'name' => 'HP E24 G5 FHD Monitor', 'manufacturer' => 'HP Inc.', 'brand' => 'HP', 'model' => 'E24 G5'],
            ['category' => 'Printers and Scanners', 'name' => 'HP LaserJet Pro MFP 4103fdw', 'manufacturer' => 'HP Inc.', 'brand' => 'HP', 'model' => '4103fdw'],
            ['category' => 'Printers and Scanners', 'name' => 'Epson WorkForce DS-780N Scanner', 'manufacturer' => 'Epson', 'brand' => 'Epson', 'model' => 'DS-780N'],
            ['category' => 'Printers and Scanners', 'name' => 'Zebra ZT411 Boarding Printer', 'manufacturer' => 'Zebra Technologies', 'brand' => 'Zebra', 'model' => 'ZT411'],
            ['category' => 'Networking Equipment', 'name' => 'Cisco Catalyst 9200L 24P Switch', 'manufacturer' => 'Cisco', 'brand' => 'Cisco', 'model' => 'C9200L-24P'],
            ['category' => 'Networking Equipment', 'name' => 'Ubiquiti UniFi U6 Pro AP', 'manufacturer' => 'Ubiquiti', 'brand' => 'UniFi', 'model' => 'U6-Pro'],
            ['category' => 'Networking Equipment', 'name' => 'Fortinet FortiGate 60F Firewall', 'manufacturer' => 'Fortinet', 'brand' => 'Fortinet', 'model' => 'FG-60F'],
            ['category' => 'Servers', 'name' => 'Dell PowerEdge R750 Rack Server', 'manufacturer' => 'Dell', 'brand' => 'Dell', 'model' => 'PowerEdge R750'],
            ['category' => 'Servers', 'name' => 'HPE ProLiant DL380 Gen11', 'manufacturer' => 'HPE', 'brand' => 'HPE', 'model' => 'DL380 Gen11'],
            ['category' => 'Mobile Devices', 'name' => 'Apple iPad Pro 12.9 EFB', 'manufacturer' => 'Apple', 'brand' => 'Apple', 'model' => 'iPad Pro 12.9'],
            ['category' => 'Mobile Devices', 'name' => 'Samsung Galaxy Tab Active4 Pro', 'manufacturer' => 'Samsung', 'brand' => 'Samsung', 'model' => 'Tab Active4 Pro'],
            ['category' => 'Mobile Devices', 'name' => 'Zebra TC57 Handheld Scanner', 'manufacturer' => 'Zebra Technologies', 'brand' => 'Zebra', 'model' => 'TC57'],
            ['category' => 'Storage Devices', 'name' => 'Synology DS923+ 4-Bay NAS', 'manufacturer' => 'Synology', 'brand' => 'Synology', 'model' => 'DS923+'],
            ['category' => 'Storage Devices', 'name' => 'Samsung T7 Shield 2TB SSD', 'manufacturer' => 'Samsung', 'brand' => 'Samsung', 'model' => 'T7 Shield'],
            ['category' => 'Computer Accessories', 'name' => 'Dell WD19TBS Thunderbolt Dock', 'manufacturer' => 'Dell', 'brand' => 'Dell', 'model' => 'WD19TBS'],
            ['category' => 'Computer Accessories', 'name' => 'APC Back-UPS 1100VA', 'manufacturer' => 'APC', 'brand' => 'APC', 'model' => 'BX1100LI'],
            ['category' => 'Computer Accessories', 'name' => 'Logitech MX Keys Business Combo', 'manufacturer' => 'Logitech', 'brand' => 'Logitech', 'model' => 'MX Keys Combo'],
        ];

        $locationsByDept = [
            'GroundOps' => ['MMIA Terminal 2 — Lagos', 'Nnamdi Azikiwe Intl — Abuja', 'Port Harcourt Station', 'Enugu Station', 'Kano Station'],
            'IT' => ['Lagos HQ — Ikeja (IT Floor)', 'IT Server Room — Ikeja', 'MMIA Terminal 2 — IT Desk', 'Abuja Station — IT Support'],
            'Flight Ops' => ['Flight Dispatch OCC — Lagos', 'Crew Briefing Room — MMIA', 'Flight Ops Wing — Ikeja HQ', 'Abuja Crew Lounge'],
            'Accounting' => ['Finance Annex — Ikeja HQ', 'Revenue Accounting — Lagos', 'Audit & Treasury Suite — Ikeja', 'Abuja Regional Finance'],
        ];

        // Per-department status plan for 30 assets (total = 120 assets):
        // 0..17  (18) => assigned
        // 18..24 (7)  => available
        // 25..27 (3)  => under_maintenance
        // 28     (1)  => retired
        // 29     (1)  => disposed (or retired for variety)
        $deptCatalogOffsets = [
            'GroundOps' => 0,
            'IT' => 6,
            'Flight Ops' => 12,
            'Accounting' => 18,
        ];

        $assetsByDept = [];
        $assignedAssetsByDept = [];
        $maintenanceAssetsByDept = [];
        $globalAssetCounter = 1;

        foreach ($departments as $deptName => $dept) {
            $assetsByDept[$deptName] = [];
            $assignedAssetsByDept[$deptName] = [];
            $maintenanceAssetsByDept[$deptName] = [];

            $activeUsers = array_values(array_filter(
                $usersByDept[$deptName],
                fn (User $u) => $u->is_active
            ));
            $officer = $officersByDept[$deptName];
            $locations = $locationsByDept[$deptName];
            $offset = $deptCatalogOffsets[$deptName];

            for ($i = 0; $i < 30; $i++) {
                $item = $catalog[($offset + $i) % count($catalog)];
                $categoryId = $categories[$item['category']]->id;

                if ($i < 18) {
                    $status = 'assigned';
                    $condition = $i % 5 === 0 ? 'new' : ($i % 4 === 0 ? 'fair' : 'good');
                } elseif ($i < 25) {
                    $status = 'available';
                    $condition = $i % 2 === 0 ? 'new' : 'good';
                } elseif ($i < 28) {
                    $status = 'under_maintenance';
                    $condition = $i % 2 === 0 ? 'damaged' : 'fair';
                } elseif ($i === 28) {
                    $status = 'retired';
                    $condition = 'poor';
                } else {
                    $status = ($globalAssetCounter % 2 === 0) ? 'disposed' : 'retired';
                    $condition = 'poor';
                }

                $assetTag = sprintf('APL-%s-%04d', $dept->code, $i + 1);
                $serialNo = sprintf('SN-%s-%04d', $dept->code, 1000 + $globalAssetCounter);
                $location = $locations[$i % count($locations)];
                $daysAgo = 15 + (($globalAssetCounter * 7) % 320);

                $asset = Asset::updateOrCreate(
                    ['asset_tag' => $assetTag],
                    [
                        'category_id' => $categoryId,
                        'department_id' => $dept->id,
                        'name' => $item['name'],
                        'manufacturer' => $item['manufacturer'],
                        'brand' => $item['brand'],
                        'model' => $item['model'],
                        'serial_number' => $serialNo,
                        'condition' => $condition,
                        'status' => $status,
                        'location' => $location,
                        'description' => "{$item['name']} deployed for {$deptName} operations at {$location}.",
                        'created_at' => $now->copy()->subDays($daysAgo + 30),
                        'updated_at' => $now->copy()->subDays($daysAgo % 25),
                    ]
                );

                $assetsByDept[$deptName][] = $asset;

                if ($status === 'assigned') {
                    // Guarantee primary demo staff user (index 1 in GroundOps/FlightOps/Accounting, index 3 in IT) gets 3 assets
                    if ($i < 3) {
                        $primaryStaffEmail = 'staff.' . strtolower(str_replace(' ', '', $deptName)) . '@airpeace.demo';
                        $recipient = collect($activeUsers)->firstWhere('email', $primaryStaffEmail) ?? $activeUsers[0];
                    } else {
                        $recipient = $activeUsers[$i % count($activeUsers)];
                    }

                    $assigner = ($i % 3 === 0) ? $primaryAdmin : $officer;
                    $assignedAt = $now->copy()->subDays(5 + (($i * 11) % 140));

                    $existingActive = AssetAssignment::where('asset_id', $asset->id)
                        ->whereNull('returned_at')
                        ->first();

                    if (!$existingActive) {
                        AssetAssignment::create([
                            'asset_id' => $asset->id,
                            'user_id' => $recipient->id,
                            'assigned_by' => $assigner->id,
                            'department_id' => $dept->id,
                            'assigned_at' => $assignedAt,
                            'returned_at' => null,
                            'notes' => "Standard {$deptName} operational allocation at {$location}.",
                        ]);
                    }

                    $assignedAssetsByDept[$deptName][] = ['asset' => $asset, 'user' => $recipient];

                    // Add a historical returned assignment on half of the assigned assets (9 per dept = 36 historical)
                    if ($i % 2 === 0) {
                        $previousUser = $activeUsers[($i + 3) % count($activeUsers)];
                        if ($previousUser->id !== $recipient->id) {
                            $hasHistory = AssetAssignment::where('asset_id', $asset->id)
                                ->whereNotNull('returned_at')
                                ->exists();

                            if (!$hasHistory) {
                                AssetAssignment::create([
                                    'asset_id' => $asset->id,
                                    'user_id' => $previousUser->id,
                                    'assigned_by' => $officer->id,
                                    'department_id' => $dept->id,
                                    'assigned_at' => $assignedAt->copy()->subDays(120),
                                    'returned_at' => $assignedAt->copy()->subDays(14),
                                    'notes' => "Returned after shift rotation and re-imaged by IT.\nReturn note: Verified good working order.",
                                ]);
                            }
                        }
                    }
                } elseif ($status === 'under_maintenance') {
                    $maintenanceAssetsByDept[$deptName][] = $asset;
                }

                $globalAssetCounter++;
            }
        }

        // 5. Seed 24 Maintenance Requests (6 per department) + Official Maintenance Logs
        $faultTemplates = [
            ['title' => 'Hardware Failure: Display flickering intermittently', 'desc' => 'Screen flickers during peak check-in/dispatch operations and occasionally goes blank.', 'priority' => 'high', 'status' => 'in_progress'],
            ['title' => 'Power/Battery Problem: Battery drains in under 40 minutes', 'desc' => 'Device loses charge rapidly off AC power and overheats near the charging port.', 'priority' => 'medium', 'status' => 'pending'],
            ['title' => 'Network/Connectivity: Intermittent Wi-Fi and LAN drops', 'desc' => 'Frequent disconnections from Air Peace corporate VLAN requiring manual adapter reset.', 'priority' => 'high', 'status' => 'in_progress'],
            ['title' => 'Software Problem: OS boot loop after security update', 'desc' => 'Workstation fails to boot past recovery prompt following scheduled patch cycle.', 'priority' => 'critical', 'status' => 'resolved'],
            ['title' => 'Physical Damage: Loose hinge and cracked bezel', 'desc' => 'Left display hinge detached slightly during ramp transit; chassis needs reinforcement.', 'priority' => 'medium', 'status' => 'closed'],
            ['title' => 'Hardware Failure: Thermal printer paper feed jam', 'desc' => 'Roller slips when printing boarding tags and manifests; requires preventative cleaning.', 'priority' => 'low', 'status' => 'rejected'],
        ];

        foreach ($departments as $deptName => $dept) {
            $deptAssigned = $assignedAssetsByDept[$deptName];
            $deptMaint = $maintenanceAssetsByDept[$deptName];
            $officer = $officersByDept[$deptName];

            foreach ($faultTemplates as $idx => $tpl) {
                if ($idx < count($deptMaint)) {
                    $targetAsset = $deptMaint[$idx];
                    $reporter = $deptAssigned[$idx % count($deptAssigned)]['user'];
                } else {
                    $pair = $deptAssigned[$idx % count($deptAssigned)];
                    $targetAsset = $pair['asset'];
                    $reporter = $pair['user'];
                }

                $reportedAt = $now->copy()->subDays(2 + ($idx * 6));
                $isHandled = in_array($tpl['status'], ['in_progress', 'resolved', 'closed', 'rejected'], true);
                $isResolved = in_array($tpl['status'], ['resolved', 'closed'], true);

                $mr = MaintenanceRequest::firstOrCreate(
                    [
                        'asset_id' => $targetAsset->id,
                        'title' => $tpl['title'],
                    ],
                    [
                        'reported_by' => $idx === 2 ? $officer->id : $reporter->id,
                        'handled_by' => $isHandled ? ($idx % 2 === 0 ? $primaryAdmin->id : $secondaryAdmin->id) : null,
                        'description' => $tpl['desc'],
                        'priority' => $tpl['priority'],
                        'status' => $tpl['status'],
                        'reported_at' => $reportedAt,
                        'resolved_at' => $isResolved ? $reportedAt->copy()->addDays(2) : null,
                    ]
                );

                // Add official maintenance logs for handled requests
                if ($isHandled && $mr->logs()->count() === 0) {
                    MaintenanceLog::create([
                        'maintenance_request_id' => $mr->id,
                        'recorded_by' => $primaryAdmin->id,
                        'activity_type' => 'Initial Diagnostics',
                        'description' => "Bench-tested {$targetAsset->name} ({$targetAsset->asset_tag}) and verified reported fault symptoms.",
                        'performed_at' => $reportedAt->copy()->addHours(5),
                    ]);

                    if ($isResolved) {
                        MaintenanceLog::create([
                            'maintenance_request_id' => $mr->id,
                            'recorded_by' => $secondaryAdmin->id,
                            'activity_type' => 'Repair & Verification',
                            'description' => 'Completed component repair, ran hardware diagnostics, and cleared device for operational return.',
                            'performed_at' => $reportedAt->copy()->addDays(2),
                        ]);
                    }
                }
            }
        }

        // 6. Seed 16 Asset Requests (4 per department: new_asset & replacement)
        $assetRequestTemplates = [
            ['type' => 'new_asset', 'cat' => 'Laptops', 'spec' => 'Dell Latitude 5440, 16GB RAM, 512GB SSD', 'reason' => 'New employee onboarding', 'just' => 'Required for daily station operations and enterprise ERP access.', 'status' => 'pending'],
            ['type' => 'replacement', 'cat' => 'Laptops', 'spec' => 'HP EliteBook 840 G10 replacement unit', 'reason' => 'Aging hardware / frequent faults', 'just' => 'Current unit has degraded battery and slow boot times affecting shift handovers.', 'status' => 'under_review'],
            ['type' => 'new_asset', 'cat' => 'Monitors', 'spec' => 'Dell UltraSharp 27" 4K Display', 'reason' => 'Role expansion / dual-screen workstation', 'just' => 'Dual monitor setup improves spreadsheet reconciliation and live schedule monitoring.', 'status' => 'approved'],
            ['type' => 'new_asset', 'cat' => 'Mobile Devices', 'spec' => 'Samsung Galaxy Tab Active4 Pro rugged tablet', 'reason' => 'Field / ramp mobility requirement', 'just' => 'Needed for paperless ramp inspection and turnaround logging.', 'status' => 'fulfilled'],
        ];

        $reqSeq = 1;
        foreach ($departments as $deptName => $dept) {
            $deptAssigned = $assignedAssetsByDept[$deptName];

            foreach ($assetRequestTemplates as $idx => $tpl) {
                $pair = $deptAssigned[$idx % count($deptAssigned)];
                $code = sprintf('AR-%s-%03d', $dept->code, $reqSeq++);
                $requestedAt = $now->copy()->subDays(3 + ($idx * 8));
                $reviewed = $tpl['status'] !== 'pending';

                AssetRequest::updateOrCreate(
                    ['request_code' => $code],
                    [
                        'requested_by' => $pair['user']->id,
                        'department_id' => $dept->id,
                        'request_type' => $tpl['type'],
                        'category_id' => $categories[$tpl['cat']]->id,
                        'asset_id' => $tpl['type'] === 'replacement' ? $pair['asset']->id : null,
                        'specification' => $tpl['spec'],
                        'request_reason' => $tpl['reason'],
                        'justification' => $tpl['just'],
                        'status' => $tpl['status'],
                        'reviewed_by' => $reviewed ? $primaryAdmin->id : null,
                        'review_notes' => $reviewed ? "Reviewed by IT Admin for {$deptName} stock allocation." : null,
                        'requested_at' => $requestedAt,
                        'reviewed_at' => $reviewed ? $requestedAt->copy()->addDays(1) : null,
                    ]
                );
            }
        }

        // 7. Seed 8 Missing Asset Reports (2 per department)
        $missingTemplates = [
            ['incident' => 'misplaced', 'status' => 'under_investigation', 'desc' => 'Device was last used during evening turnaround shift and could not be located at handover desk.'],
            ['incident' => 'lost', 'status' => 'recovered', 'desc' => 'Reported missing after inter-station travel; subsequently located at Abuja station security desk and returned.'],
        ];

        $marSeq = 1;
        foreach ($departments as $deptName => $dept) {
            $deptAssigned = $assignedAssetsByDept[$deptName];

            foreach ($missingTemplates as $idx => $tpl) {
                $pair = $deptAssigned[(10 + $idx) % count($deptAssigned)];
                $code = sprintf('MAR-%s-%03d', $dept->code, $marSeq++);
                $reportedAt = $now->copy()->subDays(4 + ($idx * 12));
                $isResolved = $tpl['status'] === 'recovered';

                MissingAssetReport::updateOrCreate(
                    ['report_code' => $code],
                    [
                        'asset_id' => $pair['asset']->id,
                        'reported_by' => $pair['user']->id,
                        'department_id' => $dept->id,
                        'handled_by' => $primaryAdmin->id,
                        'incident_type' => $tpl['incident'],
                        'last_known_location' => $pair['asset']->location ?? 'Lagos HQ — Ikeja',
                        'last_seen_date' => $reportedAt->copy()->subDay()->toDateString(),
                        'description' => $tpl['desc'],
                        'declaration_confirmed' => true,
                        'status' => $tpl['status'],
                        'resolution_notes' => $isResolved ? 'Recovered and serial number verified by IT Security.' : 'Station security review in progress.',
                        'reported_at' => $reportedAt,
                        'resolved_at' => $isResolved ? $reportedAt->copy()->addDays(3) : null,
                    ]
                );
            }
        }

        // 8. Seed Activity Logs if none exist yet
        if (ActivityLog::count() < 20) {
            $logEntries = [
                ['action' => 'dataset.seeded', 'entity_type' => 'System', 'description' => 'Initialized simulation dataset across GroundOps, IT, Flight Ops, and Accounting (48 employees, 120 IT assets).'],
                ['action' => 'asset.assigned', 'entity_type' => 'AssetAssignment', 'description' => 'Completed quarterly IT asset allocations across GroundOps and Flight Ops stations.'],
                ['action' => 'maintenance_request.updated', 'entity_type' => 'MaintenanceRequest', 'description' => 'Updated active maintenance tickets and logged diagnostic results.'],
                ['action' => 'asset_request.updated', 'entity_type' => 'AssetRequest', 'description' => 'Reviewed pending staff asset requests for new equipment and replacements.'],
                ['action' => 'missing_asset_report.updated', 'entity_type' => 'MissingAssetReport', 'description' => 'Logged recovery verification for station missing asset incident reports.'],
            ];

            foreach ($logEntries as $idx => $entry) {
                ActivityLog::create([
                    'user_id' => $idx % 2 === 0 ? $primaryAdmin->id : $secondaryAdmin->id,
                    'action' => $entry['action'],
                    'entity_type' => $entry['entity_type'],
                    'entity_id' => null,
                    'description' => $entry['description'],
                    'created_at' => $now->copy()->subHours(($idx + 1) * 3),
                    'updated_at' => $now->copy()->subHours(($idx + 1) * 3),
                ]);
            }
        }
    }
}
