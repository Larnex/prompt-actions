package com.promptactions.app

import android.app.Application
import android.content.ContentValues
import android.content.Context
import android.database.sqlite.SQLiteDatabase
import androidx.test.core.app.ApplicationProvider
import java.io.File
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(application = Application::class, sdk = [35])
class SharedTemplateStorageTest {
  private lateinit var context: Context
  private lateinit var databaseFile: File

  @Before
  fun setUp() {
    context = ApplicationProvider.getApplicationContext()
    databaseFile = File(
      File(context.filesDir, NativePopupTemplateContract.expoSqliteDirectoryName),
      NativePopupTemplateContract.databaseName
    )
    databaseFile.parentFile?.mkdirs()
    databaseFile.delete()
  }

  @After
  fun tearDown() {
    databaseFile.delete()
  }

  @Test
  fun returnsAvailableNonEmptyTemplatesWhenReadablePopupRowsExist() {
    createPromptTemplatesTable()
    insertTemplate(id = "second", title = "Second", body = "Second {{selection}}", popupEnabled = true, sortOrder = 2)
    insertTemplate(id = "first", title = "First", body = "First {{selection}}", popupEnabled = true, sortOrder = 1)
    insertTemplate(id = "hidden", title = "Hidden", body = "Hidden {{selection}}", popupEnabled = false, sortOrder = 0)

    val result = SharedTemplateStorage(context).loadPopupEnabledTemplates()

    assertEquals(
      PopupTemplateLoadResult.Available(
        listOf(
          PopupTemplate(id = "first", title = "First", body = "First {{selection}}"),
          PopupTemplate(id = "second", title = "Second", body = "Second {{selection}}")
        )
      ),
      result
    )
  }

  @Test
  fun ignoresLegacyFavoriteAndCategoryColumnsWhenReadablePopupRowsExist() {
    createLegacyPromptTemplatesTableWithFavoriteAndCategoryColumns()
    insertTemplate(id = "legacy", title = "Legacy", body = "Legacy {{selection}}", popupEnabled = true, sortOrder = 1)

    val result = SharedTemplateStorage(context).loadPopupEnabledTemplates()

    assertEquals(
      PopupTemplateLoadResult.Available(
        listOf(PopupTemplate(id = "legacy", title = "Legacy", body = "Legacy {{selection}}"))
      ),
      result
    )
  }

  @Test
  fun returnsAvailableEmptyTemplatesWhenReadableStorageHasNoPopupEnabledTemplates() {
    createPromptTemplatesTable()
    insertTemplate(id = "hidden", title = "Hidden", body = "Hidden {{selection}}", popupEnabled = false, sortOrder = 1)

    val result = SharedTemplateStorage(context).loadPopupEnabledTemplates()

    assertEquals(PopupTemplateLoadResult.Available(emptyList()), result)
  }

  @Test
  fun returnsBootstrapFallbackWhenDatabaseIsMissing() {
    val result = SharedTemplateStorage(context).loadPopupEnabledTemplates()

    assertEquals(PopupTemplateLoadResult.BootstrapFallback, result)
  }

  @Test
  fun returnsBootstrapFallbackWhenPromptTemplatesTableIsMissing() {
    SQLiteDatabase.openOrCreateDatabase(databaseFile, null).use { database ->
      database.execSQL("CREATE TABLE unrelated (id TEXT PRIMARY KEY)")
    }

    val result = SharedTemplateStorage(context).loadPopupEnabledTemplates()

    assertEquals(PopupTemplateLoadResult.BootstrapFallback, result)
  }

  @Test
  fun returnsUnavailableWhenExistingTableIsMissingRequiredNativeColumns() {
    SQLiteDatabase.openOrCreateDatabase(databaseFile, null).use { database ->
      database.execSQL(
        """
        CREATE TABLE ${NativePopupTemplateContract.tableName} (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          body TEXT NOT NULL
        )
        """.trimIndent()
      )
    }

    val result = SharedTemplateStorage(context).loadPopupEnabledTemplates()

    assertEquals(
      PopupTemplateLoadResult.Unavailable(
        UnavailableReason.MissingRequiredColumns(setOf("is_enabled_in_popup", "sort_order"))
      ),
      result
    )
  }

  @Test
  fun skipsMalformedPopupRowsWhenAtLeastOneValidRowRemains() {
    createPromptTemplatesTable()
    insertTemplate(id = "blank-title", title = " ", body = "Body", popupEnabled = true, sortOrder = 1)
    insertTemplate(id = "blank-body", title = "Blank Body", body = " ", popupEnabled = true, sortOrder = 2)
    insertTemplate(id = "valid", title = "Valid", body = "Valid {{selection}}", popupEnabled = true, sortOrder = 3)

    val result = SharedTemplateStorage(context).loadPopupEnabledTemplates()

    assertEquals(
      PopupTemplateLoadResult.Available(
        listOf(PopupTemplate(id = "valid", title = "Valid", body = "Valid {{selection}}"))
      ),
      result
    )
  }

  @Test
  fun returnsUnavailableWhenAllSelectedPopupRowsAreMalformed() {
    createPromptTemplatesTable()
    insertTemplate(id = "blank-title", title = " ", body = "Body", popupEnabled = true, sortOrder = 1)
    insertTemplate(id = "blank-body", title = "Blank Body", body = " ", popupEnabled = true, sortOrder = 2)

    val result = SharedTemplateStorage(context).loadPopupEnabledTemplates()

    assertEquals(
      PopupTemplateLoadResult.Unavailable(UnavailableReason.AllPopupRowsMalformed),
      result
    )
  }

  @Test
  fun legacyListAdapterOnlyReturnsStoredTemplatesForAvailableResults() {
    createPromptTemplatesTable()

    assertTrue(SharedTemplateStorage(context).getPopupEnabledTemplates().isEmpty())
  }

  private fun createPromptTemplatesTable() {
    SQLiteDatabase.openOrCreateDatabase(databaseFile, null).use { database ->
      database.execSQL(
        """
        CREATE TABLE ${NativePopupTemplateContract.tableName} (
          ${NativePopupTemplateContract.idColumn} TEXT PRIMARY KEY,
          ${NativePopupTemplateContract.titleColumn} TEXT,
          ${NativePopupTemplateContract.bodyColumn} TEXT,
          ${NativePopupTemplateContract.popupEnabledColumn} INTEGER,
          ${NativePopupTemplateContract.sortOrderColumn} INTEGER
        )
        """.trimIndent()
      )
    }
  }

  private fun createLegacyPromptTemplatesTableWithFavoriteAndCategoryColumns() {
    SQLiteDatabase.openOrCreateDatabase(databaseFile, null).use { database ->
      database.execSQL(
        """
        CREATE TABLE ${NativePopupTemplateContract.tableName} (
          ${NativePopupTemplateContract.idColumn} TEXT PRIMARY KEY,
          ${NativePopupTemplateContract.titleColumn} TEXT,
          category TEXT,
          is_favorite INTEGER,
          ${NativePopupTemplateContract.bodyColumn} TEXT,
          ${NativePopupTemplateContract.popupEnabledColumn} INTEGER,
          ${NativePopupTemplateContract.sortOrderColumn} INTEGER
        )
        """.trimIndent()
      )
    }
  }

  private fun insertTemplate(
    id: String,
    title: String?,
    body: String?,
    popupEnabled: Boolean,
    sortOrder: Int
  ) {
    SQLiteDatabase.openDatabase(databaseFile.absolutePath, null, SQLiteDatabase.OPEN_READWRITE).use { database ->
      val values = ContentValues().apply {
        put(NativePopupTemplateContract.idColumn, id)
        put(NativePopupTemplateContract.titleColumn, title)
        put(NativePopupTemplateContract.bodyColumn, body)
        put(NativePopupTemplateContract.popupEnabledColumn, if (popupEnabled) 1 else 0)
        put(NativePopupTemplateContract.sortOrderColumn, sortOrder)
      }
      database.insertOrThrow(NativePopupTemplateContract.tableName, null, values)
    }
  }
}
