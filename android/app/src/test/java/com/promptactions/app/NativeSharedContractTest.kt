package com.promptactions.app

import android.app.Application
import android.content.Context
import android.database.sqlite.SQLiteDatabase
import androidx.test.core.app.ApplicationProvider
import java.io.File
import org.json.JSONArray
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

// Kotlin side of contracts/native-shared.json. The TypeScript side is
// src/features/native/nativeSharedContract.test.ts.
@RunWith(RobolectricTestRunner::class)
@Config(application = Application::class, sdk = [35])
class NativeSharedContractTest {
  private val contract: JSONObject = loadContract()

  @Test
  fun selectionPlaceholderMatchesRenderer() {
    val placeholder = contract.getString("selectionPlaceholder")

    assertEquals("replaced", PromptTemplateRenderer.render(placeholder, "replaced"))
  }

  @Test
  fun databaseContractMatches() {
    val database = contract.getJSONObject("database")
    val templatesTable = database.getJSONObject("promptTemplatesTable")
    val targetsTable = database.getJSONObject("aiHandoffTargetsTable")

    assertEquals(database.getString("name"), NativePopupTemplateContract.databaseName)
    assertEquals(templatesTable.getString("name"), NativePopupTemplateContract.tableName)
    assertEquals(templatesTable.getJSONArray("requiredColumns").toStringList(), NativePopupTemplateContract.requiredColumns.toList())
    assertEquals(targetsTable.getString("name"), NativeAiHandoffSettingsContract.tableName)
    assertEquals(
      targetsTable.getJSONArray("requiredColumns").toStringList().toSet(),
      NativeAiHandoffSettingsContract.requiredColumns
    )
  }

  @Test
  fun bootstrapDefaultTemplatesMatch() {
    val expected = contract.getJSONArray("defaultPromptTemplates").toObjectList()
      .sortedBy { it.getInt("sortOrder") }
    val actual = DefaultPopupTemplates.templates

    assertEquals(expected.map { it.getString("id") }, actual.map { it.id })
    assertEquals(expected.map { it.getString("title") }, actual.map { it.title })
    assertEquals(expected.map { it.getString("body") }, actual.map { it.body })
    assertTrue(
      "Bootstrap shows every default template, so all must be enabled in popup",
      expected.all { it.getBoolean("isEnabledInPopup") }
    )
  }

  @Test
  fun aiTargetsMatchInDisplayOrder() {
    val expected = contract.getJSONArray("aiTargets").toObjectList()

    assertEquals(expected.map { it.getString("id") }, AiTargetPackages.functionalTargets.map { it.id.toSettingsId() })
    assertEquals(expected.map { it.getString("packageName") }, AiTargetPackages.functionalTargets.map { it.packageName })
  }

  @Test
  fun bootstrapAiTargetDefaultsMatch() {
    val context: Context = ApplicationProvider.getApplicationContext()
    File(File(context.filesDir, NativePopupTemplateContract.expoSqliteDirectoryName), NativePopupTemplateContract.databaseName).delete()
    val expected = contract.getJSONArray("aiTargets").toObjectList()
    val expectedEnabled = expected
      .filter { it.getBoolean("defaultEnabled") }
      .map { it.getString("id").toAiTargetIdOrNull() }
      .toSet()

    val visible = SharedAiHandoffSettingsStorage(context)
      .loadVisibleAiTargetIds(AiTargetPackages.functionalTargets.map { it.id }.toSet())

    assertEquals(expectedEnabled, visible)
    assertEquals(expected.size, expectedEnabled.size)
  }

  @Test
  fun unknownAiTargetIdIsDroppedFromStoredRows() {
    val context: Context = ApplicationProvider.getApplicationContext()
    val databaseFile = File(File(context.filesDir, NativePopupTemplateContract.expoSqliteDirectoryName), NativePopupTemplateContract.databaseName)
    val contractTargetIds = contract.getJSONArray("aiTargets").toObjectList().map { it.getString("id") }
    val detected = AiTargetPackages.functionalTargets.map { it.id }.toSet()
    databaseFile.parentFile?.mkdirs()
    databaseFile.delete()

    writeAiTargetRows(databaseFile, listOf("not-a-target"))
    assertEquals(emptySet<AiTargetId>(), SharedAiHandoffSettingsStorage(context).loadVisibleAiTargetIds(detected))

    writeAiTargetRows(databaseFile, listOf("not-a-target") + contractTargetIds)
    assertEquals(
      contractTargetIds.map { it.toAiTargetIdOrNull() }.toSet(),
      SharedAiHandoffSettingsStorage(context).loadVisibleAiTargetIds(detected)
    )
  }

  private fun writeAiTargetRows(databaseFile: File, enabledIds: List<String>) {
    databaseFile.delete()
    SQLiteDatabase.openOrCreateDatabase(databaseFile, null).use { database ->
      database.execSQL("CREATE TABLE ${NativeAiHandoffSettingsContract.tableName} (id TEXT PRIMARY KEY, is_enabled INTEGER NOT NULL)")
      enabledIds.forEach { id ->
        database.execSQL("INSERT INTO ${NativeAiHandoffSettingsContract.tableName} (id, is_enabled) VALUES (?, 1)", arrayOf(id))
      }
    }
  }

  private fun loadContract(): JSONObject {
    // Gradle runs unit tests with the module directory (android/app) as working directory.
    val file = File("../../contracts/native-shared.json")
    check(file.isFile) {
      "Contract file not found at ${file.absolutePath}. Run unit tests through Gradle from android/."
    }
    return JSONObject(file.readText())
  }

  private fun JSONArray.toStringList(): List<String> = (0 until length()).map { getString(it) }

  private fun JSONArray.toObjectList(): List<JSONObject> = (0 until length()).map { getJSONObject(it) }
}
