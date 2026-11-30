<?php

namespace Tests\Feature;

use App\Models\Asset;
use App\Models\AssetAssignment;
use App\Models\AssetCategory;
use App\Models\Department;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class StaffWorkflowsApiTest extends TestCase
{
    use DatabaseTransactions;

    private Role $adminRole;
    private Role $officerRole;
    private Role $staffRole;
    private Department $deptA;
    private Department $deptB;
    private AssetCategory $laptopCategory;
    private User $admin;
    private User $staffA;
    private User $staffB;
    private Asset $assignedAsset;
    private Asset $unassignedAsset;

    protected function setUp(): void
    {
        parent::setUp();

        $this->adminRole = Role::firstOrCreate(['name' => 'Admin'], ['description' => 'System Administrator']);
        $this->officerRole = Role::firstOrCreate(['name' => 'Department Officer'], ['description' => 'Department Officer']);
        $this->staffRole = Role::firstOrCreate(['name' => 'Staff'], ['description' => 'Staff Member']);

        $this->deptA = Department::create(['name' => 'Test MCC Dept', 'code' => 'TMCC']);
        $this->deptB = Department::create(['name' => 'Test FOPS Dept', 'code' => 'TFOP']);

        $this->laptopCategory = AssetCategory::firstOrCreate(['name' => 'Laptop'], ['description' => 'Portable computers']);

        $this->admin = User::create([
            'name' => 'Test Admin User',
            'email' => 'test-admin-sw@airpeace.test',
            'password' => bcrypt('password'),
            'role_id' => $this->adminRole->id,
            'department_id' => $this->deptA->id,
            'employee_number' => 'TEST-APL-0001',
            'is_active' => true,
        ]);

        $this->staffA = User::create([
            'name' => 'Test Staff A',
            'email' => 'test-staffa-sw@airpeace.test',
            'password' => bcrypt('password'),
            'role_id' => $this->staffRole->id,
            'department_id' => $this->deptA->id,
            'employee_number' => 'TEST-APL-0002',
            'is_active' => true,
        ]);

        $this->staffB = User::create([
            'name' => 'Test Staff B',
            'email' => 'test-staffb-sw@airpeace.test',
            'password' => bcrypt('password'),
            'role_id' => $this->staffRole->id,
            'department_id' => $this->deptB->id,
            'employee_number' => 'TEST-APL-0003',
            'is_active' => true,
        ]);

        $this->assignedAsset = Asset::create([
            'category_id' => $this->laptopCategory->id,
            'department_id' => $this->deptA->id,
            'asset_tag' => 'TEST-LAP-001',
            'name' => 'Lenovo ThinkPad E14',
            'serial_number' => 'TEST-SN-LAP-001',
            'condition' => 'good',
            'status' => 'assigned',
            'location' => 'MCC Office',
        ]);

        $this->unassignedAsset = Asset::create([
            'category_id' => $this->laptopCategory->id,
            'department_id' => $this->deptB->id,
            'asset_tag' => 'TEST-LAP-002',
            'name' => 'HP EliteBook 840',
            'serial_number' => 'TEST-SN-LAP-002',
            'condition' => 'good',
            'status' => 'available',
            'location' => 'FOPS Office',
        ]);

        AssetAssignment::create([
            'asset_id' => $this->assignedAsset->id,
            'user_id' => $this->staffA->id,
            'department_id' => $this->deptA->id,
            'assigned_by' => $this->admin->id,
            'assigned_at' => now()->subDays(10),
        ]);
    }

    public function test_staff_can_submit_and_view_new_asset_request(): void
    {
        $this->actingAs($this->staffA);

        $response = $this->postJson('/api/asset-requests', [
            'request_type' => 'new_asset',
            'category_id' => $this->laptopCategory->id,
            'specification' => '16GB RAM, 512GB SSD Laptop',
            'request_reason' => 'Existing equipment is Inefficient',
            'justification' => 'Needed for daily flight dispatch logs.',
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.request_type', 'new_asset')
            ->assertJsonPath('data.status', 'pending')
            ->assertJsonPath('data.requested_by', $this->staffA->id);

        $requestId = $response->json('data.id');

        $this->getJson('/api/asset-requests')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        // Another staff member cannot see Staff A's request.
        $this->actingAs($this->staffB);
        $this->getJson('/api/asset-requests')
            ->assertOk()
            ->assertJsonCount(0, 'data');

        $this->getJson("/api/asset-requests/{$requestId}")
            ->assertForbidden();
    }

    public function test_staff_replacement_request_enforces_asset_assignment(): void
    {
        $this->actingAs($this->staffA);

        // Cannot request replacement for an unassigned asset.
        $this->postJson('/api/asset-requests', [
            'request_type' => 'replacement',
            'asset_id' => $this->unassignedAsset->id,
            'specification' => 'ThinkPad T14s Gen 5',
            'justification' => 'Persistent hardware crashes.',
        ])->assertForbidden();

        // Can request replacement for their own assigned asset.
        $this->postJson('/api/asset-requests', [
            'request_type' => 'replacement',
            'asset_id' => $this->assignedAsset->id,
            'specification' => 'ThinkPad T14s Gen 5',
            'justification' => 'Persistent hardware crashes.',
        ])->assertCreated()
            ->assertJsonPath('data.asset_id', $this->assignedAsset->id)
            ->assertJsonPath('data.category_id', $this->laptopCategory->id);
    }

    public function test_only_admin_can_review_asset_request(): void
    {
        $this->actingAs($this->staffA);

        $created = $this->postJson('/api/asset-requests', [
            'request_type' => 'new_asset',
            'category_id' => $this->laptopCategory->id,
            'specification' => 'HP ProOne G11',
            'justification' => 'Redundant workstation.',
        ])->assertCreated();

        $requestId = $created->json('data.id');

        // Staff cannot update status.
        $this->patchJson("/api/asset-requests/{$requestId}", [
            'status' => 'approved',
        ])->assertForbidden();

        // Admin can review and approve.
        $this->actingAs($this->admin);
        $this->patchJson("/api/asset-requests/{$requestId}", [
            'status' => 'approved',
            'review_notes' => 'Approved for next allocation batch.',
        ])->assertOk()
            ->assertJsonPath('data.status', 'approved')
            ->assertJsonPath('data.reviewed_by', $this->admin->id);
    }

    public function test_staff_missing_asset_report_workflow_and_rules(): void
    {
        $this->actingAs($this->staffA);

        // Declaration must be accepted.
        $this->postJson('/api/missing-asset-reports', [
            'asset_id' => $this->assignedAsset->id,
            'incident_type' => 'suspected_theft',
            'last_known_location' => 'MCC Office',
            'last_seen_date' => '2026-11-28',
            'description' => 'Left on desk yesterday and could not be found.',
            'declaration_confirmed' => false,
        ])->assertUnprocessable();

        // Cannot report an asset not assigned to the staff member.
        $this->postJson('/api/missing-asset-reports', [
            'asset_id' => $this->unassignedAsset->id,
            'incident_type' => 'lost',
            'last_known_location' => 'Terminal 2',
            'last_seen_date' => '2026-11-28',
            'description' => 'Unaccounted for.',
            'declaration_confirmed' => true,
        ])->assertForbidden();

        // Valid missing asset report succeeds.
        $created = $this->postJson('/api/missing-asset-reports', [
            'asset_id' => $this->assignedAsset->id,
            'incident_type' => 'suspected_theft',
            'last_known_location' => 'MCC Office',
            'last_seen_date' => '2026-11-28',
            'description' => 'Left on desk yesterday and could not be found.',
            'declaration_confirmed' => true,
        ])->assertCreated()
            ->assertJsonPath('data.status', 'reported')
            ->assertJsonPath('data.reported_by', $this->staffA->id);

        $reportId = $created->json('data.id');

        // Duplicate open report for the same asset is blocked.
        $this->postJson('/api/missing-asset-reports', [
            'asset_id' => $this->assignedAsset->id,
            'incident_type' => 'lost',
            'last_known_location' => 'MCC Office',
            'last_seen_date' => '2026-11-28',
            'description' => 'Duplicate submission.',
            'declaration_confirmed' => true,
        ])->assertUnprocessable();

        // Staff cannot update investigation status.
        $this->patchJson("/api/missing-asset-reports/{$reportId}", [
            'status' => 'under_investigation',
        ])->assertForbidden();

        // Admin can update investigation and resolution status.
        $this->actingAs($this->admin);
        $this->patchJson("/api/missing-asset-reports/{$reportId}", [
            'status' => 'recovered',
            'resolution_notes' => 'Found in adjacent briefing room.',
        ])->assertOk()
            ->assertJsonPath('data.status', 'recovered')
            ->assertJsonPath('data.handled_by', $this->admin->id);
    }
}
